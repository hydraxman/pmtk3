import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import test from 'node:test';
import type { PublicCatalog, PublicDetail } from '../pages/types.js';
import { renderWalkthrough } from '../pages/walkthrough.js';

const repo = resolve(import.meta.dirname, '..', '..');
const archive = join(repo, 'docs', 'demoOutput', 'bookDemos');
const published = join(repo, 'web-lab', 'dist', 'pages');
const read = (file: string) => readFileSync(file, 'utf8');

// Independent evidence for the mathematical operation in each step. Verify
// against the tracked originals even in a clean checkout without dist/.
const evidence: Record<string, string[]> = {
  knnClassifyDemo: ['knnPredict(model, Xtest)', 'plot(Ks, errRateTrain', 'cvEstimate(', 'oneStdErrorRule('],
  centralLimitDemo: ['convolutionHist(N(i)', 'mean(betarnd(', 'bar(binLocations,counts)'],
  binomialBetaPosteriorDemo: ['data(2).N1 = 40', 'prior.a + nsucc', 'plot(x, Ppost'],
  naiveBayesBowDemo: ['naiveBayesFit(', 'bar(model.theta', 'sort(model.theta', 'mutualInfoClassFeaturesBinary('],
  sensorFusion2d: ['0.05*eye(2)', 'gaussSoftCondition(', 'gaussPlot2d(post.mu'],
  discrimAnalysisDboundariesDemo: ['model(1).SigmaPooled', 'model(2).Sigma', 'model(4).Sigma', 'discrimAnalysisPredict('],
  coinsModelSelDemo: ['ind2subv(', 'exp(betaln(', 'p0 = (1/2)^N', 'plot(exp(logBF)'],
  linregPolyVsRegDemo: ['testMse(k)', 'cvEstimate(', 'logev(k)] = linregFitBayes', 'plot(log(alphas), cvErr'],
  linregPostPredDemo: ['linregPredict(modelMLE', 'linregPredictBayes(', 'errorbar(', 'gaussSample('],
  logregLaplaceGirolamiDemo: ['Log_Like + Log_Prior', 'max(Log_Joint)', 'logregFitBayes(', 'gaussSample(wMAP'],
  visualizeAlarmNetwork: ['parseAlarmData()', 'plotGraphvizStatic(', 'function N = camelCaseNames()'],
  mixGaussDemoFaithful: ['standardizeCols(X)', 'mkStochastic(ones(N,K))', 'mixGaussFit(X, K', 'colors = [post(:,1)'],
  pcaDemo2d: ['Z(:,1)*W(:,1)', 'w=W(:,2)', 'pcaPmtk(X, 1)', 'Z2*W'],
  lassoPathProstate: ['norm(wOLS, 1)', "lars(X, y, 'lasso')", 'minConf_PQN(', 'plot(log(lambdas)'],
  ridgePathProstate: ['logspace(4, 0', 'linregFit(', 'linregDofL2('],
  svmCgammaDemo: ['Crange = logspace', 'bestParams, CVmu', 'reshape(CVmu'],
  gprDemoChangeHparams: ['chol(feval(', 'log(0.3)', 'S2 - exp(2*loghyper(3))', 'mu+2*sqrt(S2)'],
  mlpPriorsDemo: ['params0(1)/10', 'mlpprior(', 'mlpfwd(', 'title(ttl{t})'],
  casinoDemo: ['transmat = [0.95', 'hmmMap(model, observed)', 'hmmInferNodes(model, observed)', 'plot(gamma(loaded,:)'],
  kalmanTrackingDemo: ['Q = 0.001*eye(ss)', 'kalmanSmoother(', 'sqrt(sum(sum(dsmooth.^2)))', '0.1*Vfilt('],
  gibbsDemoIsing: ['Js = [0.5, 1.44, 5]', 'imagesc(Xsamp', 'for iter = 1 : 50000', 'sigmoid(2*J*wi)'],
  mixGaussVbDemoFaithful: ['mixGaussBayesFit(', 'plot(loglikHist', 'weight(i) < 0.001', 'bar(alpha)'],
  rejectionSamplingDemo: ['floor(alpha)', 'gampdf(alpha-k', 'M*gampdf(xs'],
  sampleCdf: ['randn([1,100000])', 'sum(x < y(k))', 'plot([y(u),y(u)]'],
  mcmcGmmDemo: ['mixGaussLogprob(', 'gibbsSample(', 'metropolisHastings(', 'u/nb_iter*Nbins/200'],
  gibbsGaussDemo: ['gaussPlot2d(', 'varx1Cond =', 'blueSeq = [', 'plot(blueSeq('],
  spectralClusteringDemo: ['kmeansElkan(data', 'L = D * A * D', 'eigs(L, num_clusters)', 'plotData(data'],
  chowliuTreeDemo: ['treegmFit(X)', 'hist(ll,100)', "sort(ll, 'descend')", 'plot(doclen(ndx)'],
  bleiLDAperplexityPlot: ['mix_unigram =', '3100, 3050', 'plot(x, LDA', "ylabel('Perplexity'"],
  mnist1NNdemo: ['reshape(mnist.train_images', 'XtrainSOS = sum(', 'min(dst,[],2)', 'mean(ypred ~= ytest)'],
};

function original(id: string): PublicDetail {
  const chapter = readdirSync(archive).find(dir => existsSync(join(archive, dir, `${id}.html`)));
  assert.ok(chapter, `${id} has no MLAPP chapter`);
  const key = chapter.match(/^\((\d+)\)-/)![1];
  const sourceCode = read(join(repo, 'demos', `${id}.m`)).replace(/\r\n?/g, '\n');
  return {
    id, title: id, description: '', source: `demos/${id}.m`, sourceCode, sourceSha256: '',
    guide: key, chapters: [key], kind: 'original', status: 'success', runnable: true,
    imageCount: 0, images: [], detail: '',
  };
}

function ranges(html: string) {
  return Array.from(html.matchAll(/data-walk-start="(\d+)" data-walk-end="(\d+)"/g),
    ([, first, last]) => [Number(first), Number(last)]);
}

test('each Chinese step lands on its operation in the actual chapter-mapped .m file', () => {
  for (const [id, operations] of Object.entries(evidence)) {
    const detail = original(id);
    const html = renderWalkthrough(detail);
    const blocks = ranges(html);
    assert.equal(blocks.length, operations.length, id);
    assert.equal(html.match(/<button type="button"/g)?.length, blocks.length, id);
    assert.equal(html.match(/class="walkthrough-number">\d<\/span>\s*\p{Script=Han}/gu)?.length, blocks.length, id);
    assert.doesNotMatch(html, /\sstyle=|onclick=|data-index=|data-jump-line=/i);
    // Some originals contain entire alternative experiments inside %{ ... %}.
    let commented = false;
    const code = detail.sourceCode!.split('\n').map(line => {
      if (line.trim() === '%{') commented = true;
      if (line.trim() === '%}') commented = false;
      return commented || line.trimStart().startsWith('%') ? '' : line;
    });
    blocks.forEach(([start, end], i) => {
      const message = `${id}:${start}–${end} should contain ${operations[i]}`;
      assert.ok(start > (blocks[i - 1]?.[1] ?? 0) && end >= start && end <= code.length, message);
      assert.ok(code.slice(start - 1, end).join('\n').includes(operations[i]), message);
    });
  }
});

test('Faithful objectives and casino decoding refer to the operations inside the actual helpers', () => {
  const helper = (folder: string, name: string) =>
    read(join(repo, 'toolbox', 'LatentVariableModels', folder, `${name}.m`))
      .split('\n').filter(line => !line.trimStart().startsWith('%')).join('\n');
  const em = helper('mixGauss', 'mixGaussFit');
  assert.match(em, /emAlgo\(model, data, initFn, @estep, @mstep/);
  assert.match(em, /loglik\s*=\s*sum\(ll\) \+ cpd\.logPriorFn\(cpd\) \+ model\.mixPriorFn\(model\)/);
  assert.match(renderWalkthrough(original('mixGaussDemoFaithful')), /对数似然之和加先验项/);

  const vb = helper('mixGaussBayes', 'mixGaussBayesFit');
  assert.match(vb, /loglikHist\(iter\)\s*=\s*lowerBound\(/);
  assert.match(vb, /alpha\s*=\s*alpha0 \+ Nk/);
  assert.match(renderWalkthrough(original('mixGaussVbDemoFaithful')), /下界 ELBO/);

  assert.match(helper('hmm', 'hmmMap'), /path\s*=\s*viterbi_path\(/);
  assert.match(helper('hmm', 'hmmInferNodes'), /\[gamma, alpha, beta, logp\]\s*=\s*hmmFwdBack\(/);
  assert.match(renderWalkthrough(original('casinoDemo')), /Viterbi.*前向后向推断/s);
});

test('published originals match the reviewed source, including the truncated regression preview', {
  skip: !existsSync(join(published, 'catalog.json')),
}, () => {
  const catalog: PublicCatalog = JSON.parse(read(join(published, 'catalog.json')));
  for (const id of Object.keys(evidence)) {
    const entry = catalog.entries.find(item => item.id === id);
    assert.equal(entry?.kind, 'original', id);
    const detail: PublicDetail = JSON.parse(read(join(published, entry!.detail)));
    const source = original(id);
    assert.ok(detail.sourceCode && source.sourceCode!.startsWith(detail.sourceCode), id);
    const html = renderWalkthrough(detail);
    assert.deepEqual(ranges(html), ranges(renderWalkthrough(source)), id);
    assert.equal(renderWalkthrough({ ...detail, images: [], imageCount: 0 }), html);
    if (detail.sourceTruncated) assert.match(html, /截断/);
  }
});

test('a cut through a block offers only complete steps, never a clipped or guessed jump', () => {
  const detail = original('casinoDemo');
  const lines = detail.sourceCode!.split('\n');
  const preview = (code: string) => renderWalkthrough({
    ...detail, sourceTruncated: true, sourceLines: lines.length, sourceCode: code,
  });
  assert.equal(preview(lines.slice(0, 28).join('\n')), '');
  const complete = lines.slice(0, 56).join('\n');
  assert.deepEqual(ranges(preview(complete)), [[24, 31], [50, 56]]);
  assert.deepEqual(ranges(preview(complete.slice(0, -5))), [[24, 31]]);
});

test('source drift, wrong provenance and missing code never yield speculative guidance', () => {
  const detail = original('mixGaussDemoFaithful');
  const code = detail.sourceCode!;
  for (const patch of [
    { sourceCode: undefined }, { sourceCode: `\n${code}` }, { sourceCode: code.replace('0.1*eye', '5*eye') },
    { source: 'another.m' }, { id: 'toString' }, { chapters: [] }, { status: 'failed' },
    { kind: 'reproduction' as const }, { kind: 'helper' as const },
  ]) assert.equal(renderWalkthrough({ ...detail, ...patch }), '');
  assert.equal(renderWalkthrough({ ...detail, sourceCode: code.replaceAll('\n', '\r\n') }), renderWalkthrough(detail));
});
