import { bridgeLabs, mountBridgeLabs, renderBridgeLab } from './bridge-labs';
import { interactiveLabs, mountInteractiveBoxes, renderInteractiveBox } from './interactive';
import { methodLabs, mountMethodLabs, renderMethodLab } from './methods';
import { fieldNotes, type Check } from './field-notes';

export const labs = [
  ...interactiveLabs.map(l => ({ ...l, render: () => renderInteractiveBox(l.id) })),
  ...methodLabs.map(l => ({ ...l, render: () => renderMethodLab(l.chapter) })),
  ...bridgeLabs.map(l => ({ ...l, render: () => renderBridgeLab(l.chapter) })),
].sort((a, b) => Number(a.chapter) - Number(b.chapter));

export function mountLabs(root: HTMLElement) {
  mountInteractiveBoxes(root);
  mountMethodLabs(root);
  mountBridgeLabs(root);
}

export type Responses = Record<string, number>;
const steps = ['predict', 'transfer'] as const;
export function quizState(key: string, answers: Responses) {
  const solved = steps.filter(step => answers[`${key}:${step}`] === fieldNotes[key][step].answer);
  const missed = steps.find(step => `${key}:${step}` in answers && !solved.includes(step));
  return { solved: solved.length, passed: solved.length === steps.length, missed };
}

function question(q: Check, step: string) {
  return `<section class="course-question" id="question-${step}" data-check="${step}">
    <h3>${q.ask}</h3>
    <div class="course-options">${q.choices.map((opt, i) =>
      `<button type="button" data-option="${i}" aria-pressed="false">${opt}</button>`).join('')}</div>
    <p class="course-feedback" role="status" hidden></p></section>`;
}

export function openLesson(key: string) {
  const scene = fieldNotes[key];
  return `<article class="course-scene">
    <div><h2>${scene.title}</h2><p>${scene.scene}</p></div>
    ${question(scene.predict, 'predict')}</article>`;
}

export function closeLesson(key: string) {
  return `<article class="course-test" id="chapter-test">
    <div class="course-score"><h2>换个条件，再想一次</h2><span aria-live="polite"></span></div>
    ${question(fieldNotes[key].transfer, 'transfer')}
    <div class="course-test-foot"><button class="text-link" type="button" data-scroll="question-predict">↑ 回到开篇题</button>
    <button type="button" class="text-link" data-retry>重做本章两题</button></div>
  </article>`;
}

export function mountLesson(root: HTMLElement, key: string, answers: Responses, change: () => void) {
  const update = () => {
    const { solved, passed } = quizState(key, answers);
    root.querySelector('.course-score span')!.textContent = `${passed ? '自测通过' : '答对'} · ${solved} / 2`;
    root.querySelector('[data-retry]')!.toggleAttribute('hidden', !steps.some(step => `${key}:${step}` in answers));
    for (const step of steps) {
      const q = fieldNotes[key][step];
      const box = root.querySelector<HTMLElement>(`[data-check="${step}"]`)!;
      const selected = answers[`${key}:${step}`];
      const ok = q.answer === selected;
      const feedback = box.querySelector<HTMLElement>('.course-feedback')!;
      feedback.hidden = selected === undefined;
      feedback.classList.toggle('mistake', !ok);
      feedback.textContent = selected === undefined ? '' : `${ok ? '答对了。' : '再想一想。'}${q.explanation}`;
      box.querySelectorAll<HTMLButtonElement>('button').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(selected === i));
        button.classList.toggle('mistake', !ok && selected === i);
      });
    }
  };
  for (const step of steps) {
    root.querySelectorAll<HTMLButtonElement>(`[data-check="${step}"] button`).forEach((btn, i) => {
      btn.addEventListener('click', () => {
        answers[`${key}:${step}`] = i;
        update();
        change();
      });
    });
  }
  root.querySelector('[data-retry]')!.addEventListener('click', () => {
    for (const step of steps) delete answers[`${key}:${step}`];
    update();
    change();
    root.querySelector<HTMLButtonElement>('[data-check="predict"] button')!.focus();
  });
  update();
}

// Scalar Kalman update used in the opening illustration and chapter 18 problem.
export function riverScene() {
  return `<section class="river">
    <a class="river-label" href="#/chapter/18">第 18 章　·　刻舟求剑与卡尔曼滤波　↗</a>
    <h2>雾里行船，该信哪一个位置？</h2>
    <p>按航速推算，船在 10 米处。岸上报来 14 米。<br>拖动滑块，让测距越来越不准。</p>
    <svg viewBox="0 0 480 202" aria-label="沿河的预测位置、观测位置和更新估计" role="img">
      <defs><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#edf4eb"/><stop offset="1" stop-color="#c6dcd2"/></linearGradient></defs>
      <rect width="480" height="202" rx="12" fill="url(#mist)"/>
      <circle cx="401" cy="36" r="18" fill="#e79957"/>
      <path d="M0 38Q28 37 42 44T91 37L122 22Q135 13 159 39L198 63L240 56L301 21Q322 8 347 31T406 47L480 23V90H0" fill="#a7c3b7"/>
      <path d="M0 19Q12 17 35 30T102 56L159 71L219 73Q242 69 265 62L310 52L354 57Q399 61 437 44L480 31V90H0" fill="#739f8d"/>
      <path d="M0 42Q68 45 133 73L205 82L250 96H0M480 56Q407 57 384 67T285 89H480" fill="#346a5d"/>
      <path d="M0 97H246M334 100H480M5 111H99M54 115H126M386 110H448M407 116H461M8 146H57M420 145H474" stroke="#ffffff" opacity=".83"/>
      <path d="M100 51q6 -2 10 4q4 -7 12 -7M129 40q4 0 8 3q3 -5 9 -5" stroke="#184338" fill="none" stroke-width="1.6"/>
      <path d="M52 157H428M146 136V166M334 136V166" stroke="#305f52" stroke-width="1.5"/>
      ${Array.from({ length: 17 }, (_, i) => `<path d="M${52 + i * 23.5} 153v8" stroke="#305f52"/>`).join('')}
      <g fill="#184338" text-anchor="middle" font-size="18"><text x="125" y="188">预测 10 m</text><text x="355" y="188">观测 14 m</text></g>
      <g id="river-boat" transform="translate(240 137)">
        <path d="M0 0v26" stroke="#ac481a" stroke-width="2"/><circle cy="20" r="5" fill="#ac481a"/>
        <path d="M-49 -10Q-10 -4 41 -10L30 0H-34Z" fill="#123d36"/>
        <path d="M-20 -8V-17Q-18 -32 6 -27Q20 -24 21 -9Z" fill="#a9562e"/>
        <path d="M-12 -9V-23M1 -8V-26M13 -8V-21" stroke="#f1c78b" stroke-width="3"/>
        <path d="M-52 2H-5M8 3H49M-39 7H-11" stroke="white" stroke-width="2"/>
        <rect x="-61" y="-75" width="122" height="33" rx="16" fill="#123d36"/>
        <text id="river-position" y="-52" fill="#fff" text-anchor="middle" font-size="19">估计 12.0 m</text>
      </g>
    </svg>
    <label for="river-sd">测距标准差 <output for="river-sd">2.0 米</output></label>
    <input type="range" id="river-sd" min="0.5" max="6" value="2" step="0.1">
    <div class="river-result" aria-live="polite"></div>
    <a class="text-link" href="#/lab/kalman-rts">在二维轨迹上试一试 →</a></section>`;
}

export function mountRiver(root: HTMLElement) {
  const slider = root.querySelector<HTMLInputElement>('#river-sd')!;
  const draw = () => {
    const sd = slider.valueAsNumber;
    const gain = 4 / (4 + sd ** 2);
    const estimate = 10 + gain * 4;
    root.querySelector('#river-boat')!.setAttribute('transform', `translate(${146 + 47 * (estimate - 10)} 137)`);
    root.querySelector('#river-position')!.textContent = `估计 ${estimate.toFixed(1)} m`;
    root.querySelector('.river output')!.textContent = `${sd.toFixed(1)} 米`;
    root.querySelector('.river-result')!.textContent = `预测标准差固定为 2 米。新读数占 ${(gain * 100).toFixed(0)}%，船位估计为 ${estimate.toFixed(1)} 米。`;
  };
  slider.addEventListener('input', draw);
  draw();
}
