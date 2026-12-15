import test from 'node:test';
import assert from 'node:assert/strict';
import { chapterGuides, guides, guideFor } from '../pages/content.js';
import { bridgeChapters, chapterCurriculum, chapterInteractiveLab, chapterSymbols, featuredDemos, learningStages, learningTracks } from '../pages/curriculum.js';
import { hsLessons } from '../pages/highschool.js';
import { graduateGlossary, graduateSeminars } from '../pages/guided-lessons.js';
import { executeMathProgram, renderMathBoardSvg } from '../pages/math-dsl.js';
import { fieldNotes } from '../pages/field-notes.js';
import { bridgeGuide, relay, winUpdate } from '../pages/bridge-labs.js';

test('chapter notes cover only the 25 official output groups with mathematical context', () => {
  assert.deepEqual(chapterGuides.map(guide => guide.number), [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 24, 25, 26, 27, 28]);
  for (const guide of guides) {
    assert.ok(guide.summary.length > 25 && guide.formula.length > 4 && guide.symbols.length > 10, guide.title);
    assert.equal(guide.lookFor.length, 2);
    assert.ok(guide.prerequisites && guide.intuition && guide.english);
  }
});

test('curriculum stages, bridge chapters, symbols, labs, and learning tracks cover all 28 MLAPP chapters cleanly', () => {
  const stageChapters = learningStages.flatMap(s => s.chapters);
  assert.equal(stageChapters.length, 28);
  assert.equal(new Set(stageChapters).size, 28);
  assert.deepEqual(Object.keys(bridgeChapters).sort((a, b) => Number(a) - Number(b)), ['9', '20', '22']);
  assert.equal(Object.keys(chapterInteractiveLab).length, 12);
  for (const guide of [...chapterGuides, ...Object.keys(bridgeChapters).map(bridgeGuide)]) {
    const lesson = fieldNotes[guide.key];
    for (const q of [lesson.predict, lesson.transfer]) {
      assert.ok(q.choices[q.answer] && q.explanation, guide.title);
      assert.equal(new Set(q.choices).size, q.choices.length);
    }
    const meta = chapterCurriculum[guide.key];
    assert.ok(meta, `missing curriculum for chapter ${guide.key}`);
    assert.ok(meta.why && meta.pitfall && meta.checkpoint.q && meta.checkpoint.a && meta.formulaHtml);
    const syms = chapterSymbols[guide.key];
    assert.ok(syms && syms.length >= 2, `missing interactive symbol glosses for chapter ${guide.key}`);
    for (const sym of syms) assert.ok(meta.formulaHtml.includes(`data-sym="${sym.id}"`), `chapter ${guide.key} formula missing data-sym="${sym.id}"`);
  }
  for (const track of learningTracks) {
    assert.ok(track.chapters.length >= 8);
    for (const k of track.chapters) assert.ok(k in chapterCurriculum, `track ${track.id} references unknown chapter ${k}`);
  }
  for (const item of featuredDemos) {
    assert.ok(item.chapter in chapterCurriculum && item.zhTitle && item.focus && item.observe && item.takeaway, item.id);
  }
});

test('high school step-by-step math DSL executes all 8 lessons cleanly without eval', () => {
  assert.equal(hsLessons.length, 8);
  for (const lesson of hsLessons) {
    const trace = executeMathProgram(lesson.code);
    assert.equal(trace.error, undefined, `${lesson.id}: ${trace.error?.message}`);
    assert.ok(trace.steps.length >= 4, `${lesson.id} should have multiple executable steps`);
    const last = trace.steps.at(-1)!;
    assert.ok(last.ops.length >= 1, `${lesson.id} should emit draw operations`);
    const svg = renderMathBoardSvg(last.ops, lesson.board);
    assert.match(svg, /^<svg /);
    assert.doesNotMatch(svg, /\bNaN\b|\bInfinity\b|\bundefined\b/);
  }
  // Verify quadratic challenge passes on solution and rejects initial values
  const quad = hsLessons[0];
  assert.equal(quad.challenge.check(executeMathProgram(quad.code)).passed, false);
  const solved = quad.code.replace('a = 0.8', 'a = -0.5').replace('h = 1.0', 'h = -1').replace('k = -1.5', 'k = 3');
  assert.equal(quad.challenge.check(executeMathProgram(solved)).passed, true);
});

test('Mathigon-inspired graduate seminars reference valid glossary entries and chapters', () => {
  assert.equal(graduateSeminars.length, 11);
  for (const sem of graduateSeminars) {
    assert.ok(sem.primaryChapter in chapterCurriculum, sem.id);
    assert.ok(sem.steps.length >= 2, sem.id);
    for (const step of sem.steps) {
      const joined = step.body.join(' ');
      for (const m of joined.matchAll(/\[\[gloss:([a-z_]+)\|/g)) {
        assert.ok(m[1] in graduateGlossary, `${sem.id} unknown glossary term ${m[1]}`);
      }
      for (const m of joined.matchAll(/\{\{blank:([a-z0-9_-]+)\}\}/g)) {
        assert.ok(step.blanks?.some(b => b.id === m[1]), `${sem.id} missing blank ${m[1]}`);
      }
    }
  }
});

test('eliminating a station agrees with enumerating paths and EP recovers half-normal moments', () => {
  for (const a of [0, 0.3, 1]) {
    for (const b of [0, 0.1, 0.7, 1]) {
      const { message, direct } = relay(a, b);
      assert.ok(Math.abs(message - direct) < 1e-12);
      if (b === 0.1) assert.ok(Math.abs(message - 0.125) < 1e-12);
    }
  }
  const { mean, variance } = winUpdate(0);
  assert.ok(Math.abs(mean - Math.sqrt(2 / Math.PI)) < 1e-10);
  assert.ok(Math.abs(variance - (1 - 2 / Math.PI)) < 1e-10);
  assert.ok(Math.abs(winUpdate(-2).prob - 0.02275013) < 1e-7);
});

test('official chapter evidence always wins and editorial links do not fabricate memberships', () => {
  const original = ['1'];
  assert.equal(guideFor('pcaDemo3d', original), '1');
  assert.deepEqual(original, ['1']);
  assert.equal(guideFor('demoRosenConstrained', []), 'optimization');
  assert.equal(guideFor('hmmNbestDemo', []), '17');
  assert.equal(guideFor('memoryMapDemo', []), 'computation');
});
