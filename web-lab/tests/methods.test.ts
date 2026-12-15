import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cartReadings, dualPosterior, importanceSampling, kalmanRTS, methodLabs,
  renderMethodLab, repeatedSampling, sampleDocument,
} from '../pages/methods.js';

function near(actual: number, expected: number, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);
}

test('6: known-σ coverage and MSE decomposition; shrinkage leaves the intervals alone', () => {
  const run = repeatedSampling(16, 95, 5000, 0.5, 42);
  near(run.half, 3.919927969);
  near(run.hits / 5000, 0.95, 0.012);
  near(run.mse, run.bias ** 2 + run.variance);
  near(run.mse, 2, 0.1);
  assert.deepEqual(run.intervals.slice(0, 20), repeatedSampling(16, 95, 20, 0, 42).intervals);
});

test('15: symmetric design gives analytic intercept; both solves agree even for more features than data', () => {
  const center = dualPosterior(1, 1, 1).predict(14);
  near(center.weight.mean, 2.5 / 9);
  near(center.func.variance, 1 / 9);
  const model = dualPosterior(9, 5, 0.1);
  for (const hour of [8, 9, 13.5, 18, 20]) {
    const { weight, func } = model.predict(hour);
    near(weight.mean, func.mean);
    near(weight.variance, func.variance);
    assert.ok(func.variance > 0);
  }
});

test('18: RTS recovers static Gaussian conditioning and contracts planar uncertainty', () => {
  const readings = [[1, 4], [2, -1]].map(observation => ({ observation, motion: [0, 0] }));
  const [first] = kalmanRTS(readings, 0, 1);
  near(first.filtered.mean[1], 4 / 3);
  near(first.smoothed.mean[0], 1);
  near(first.smoothed.mean[1], 0.75);
  near(first.smoothed.cov[0][0], 1 / 3);
  near(first.smoothed.cov[1][1], 0.5);
  const track = kalmanRTS(cartReadings(42), 0.12, 1);
  assert.deepEqual(track.at(-1)!.smoothed, track.at(-1)!.filtered);
  for (const { filtered, smoothed } of track.slice(0, -1)) {
    const p = smoothed.cov;
    near(p[0][1], p[1][0]);
    assert.ok(p[0][0] * p[1][1] > p[0][1] ** 2 && p[0][0] < filtered.cov[0][0]);
  }
});

test('23: equal weights recover N; high-dimensional mismatch concentrates normalized mass', () => {
  near(importanceSampling(64, 0, 500, 42).ess, 500);
  const { curve, weights, ess } = importanceSampling(64, 1, 500, 42);
  near(weights.reduce((s, w) => s + w, 0), 1);
  near(ess, 1 / weights.reduce((s, w) => s + w * w, 0));
  assert.ok(ess >= 1 && ess < curve[0] / 10);
});

test('27: topics shared across documents, reproducible prefixes and categorical frequencies', () => {
  const doc = sampleDocument(0.7, 60, 1, 10000, 42);
  const other = sampleDocument(0.7, 60, 2, 10, 42);
  assert.deepEqual(other.phi, doc.phi);
  assert.notDeepEqual(other.theta, doc.theta);
  assert.deepEqual(doc.tokens.slice(0, 10), sampleDocument(0.7, 60, 1, 10, 42).tokens);
  for (const p of [doc.theta, ...doc.phi]) near(p.reduce((s, v) => s + v, 0), 1);
  const joint = doc.tokens.filter(t => t.topic === 0 && t.word === 0).length / doc.tokens.length;
  near(joint, doc.theta[0] * doc.phi[0][0], 0.012);
});

test('cards can be embedded repeatedly without colliding with existing labs or CSP', () => {
  for (const { chapter, id } of methodLabs) {
    const html = renderMethodLab(chapter);
    assert.ok(html.startsWith(`<section class="ilab-card method-lab" data-method="${id}"`));
    assert.doesNotMatch(html, /data-ilab|\s(?:id|style|on\w+)=|NaN|Infinity/);
  }
  assert.equal(renderMethodLab('unknown'), '');
});
