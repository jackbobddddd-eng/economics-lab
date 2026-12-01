// Headless check of the economics-lab page logic (no browser needed).
// Extracts the page's inline script, stubs a minimal DOM, runs every draw path
// and asserts that no stat box ever receives NaN / undefined.
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const src = html.split('<script>')[1].split('</script>')[0];

const ids = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
const sliders = {};
for (const m of html.matchAll(/<input type="range" id="([^"]+)"[^>]*value="([^"]*)"/g)) {
  sliders[m[1]] = m[2];
}

const text = {};
function el(id) {
  if (!el._c[id]) {
    el._c[id] = {
      id,
      value: sliders[id] !== undefined ? sliders[id] : '',
      textContent: '',
      innerHTML: '',
      dataset: {},
      style: {},
      classList: { toggle(){}, add(){}, remove(){} },
      setAttribute(){}, getAttribute(){ return null; },
      addEventListener(){}, appendChild(){}, querySelectorAll(){ return []; },
      closest(){ return null; }, getContext(){ return null; }
    };
  }
  return el._c[id];
}
el._c = {};

const canvasStub = new Proxy({}, {
  get(t, k) {
    if (k === 'width' || k === 'height') return 900;
    if (k === 'getContext') return () => ctxStub;
    return () => {};
  },
  set() { return true; }
});
const ctxStub = new Proxy({}, {
  get(t, k) {
    if (k === 'canvas') return canvasStub;
    return () => {};
  },
  set() { return true; }
});

global.document = {
  getElementById(id) {
    if (id.endsWith('Canvas')) return canvasStub;
    return el(id);
  },
  querySelectorAll() { return []; },
  createElement() { return { style: {}, appendChild(){}, textContent: '' }; }
};
global.window = {
  addEventListener(){},
  matchMedia: () => ({ matches: false, addEventListener(){}, addListener(){} })
};
global.getComputedStyle = () => ({ getPropertyValue: () => '#000' });
global.setInterval = () => 1;
global.clearInterval = () => {};

// expose the stats objects to the test
const instrumented = src.replace(
  '  buildQuiz();',
  '  buildQuiz(); global.__t = { drawAll: drawAll, stepMoney: stepMoney, resetMoney: resetMoney, drawTax: drawTax, drawSD: drawSD, drawPC: drawPC, drawTrade: drawTrade, drawMoney: drawMoney };'
);
const fn = new Function(instrumented);
fn();

// the stat boxes only: elements the page writes numbers into
const STAT_IDS = ids.filter(id => /Out$/.test(id) || /^(sdPrice|sdQty|sdCS|sdPS|taxBuyer|taxSeller|taxRev|taxDwl|pcMarket|pcQty|pcShort|pcSurplus|tNorth|tSouth|tTrade|tNoTrade|mInfl|mGap|mPeak|mSettle)$/.test(id));

const t = global.__t;
const bad = [];
function scan(label) {
  for (const id of ids) {
    const v = String(el(id).textContent);
    if (v === '' || v === 'undefined' || /NaN|Infinity/.test(v)) {
      // stat boxes only: those with ids we care about
      if (STAT_IDS.includes(id)) bad.push(`${label}: #${id} = "${v}"`);
    }
  }
}

t.drawAll();
scan('initial draw');

// sweep every slider across its range and redraw
for (const m of html.matchAll(/<input type="range" id="([^"]+)"[^>]*min="([^"]*)"[^>]*max="([^"]*)"/g)) {
  const [_, id, min, max] = m;
  if (['mResp', 'mPers', 'mShock'].includes(id)) continue;
  for (const v of [min, (Number(min) + Number(max)) / 2, max]) {
    el(id).value = String(v);
    t.drawAll();
    scan(`${id}=${v}`);
  }
  el(id).value = sliders[id];
}

// money model: run 60 steps with a shock
el('mShock').value = '2'; el('mResp').value = '1.5'; el('mPers').value = '0.7';
t.resetMoney();
for (let i = 0; i < 60; i++) t.stepMoney();
scan('money 60 steps');

// quiz wiring
const qCount = (html.match(/<div class="q"/g) || []).length;
const questionsInJs = (src.match(/\{ q:/g) || []).length;

const result = {
  stat_boxes_checked: STAT_IDS.length,
  quiz_questions_in_html: qCount,
  quiz_questions_in_js: questionsInJs,
  problems: bad
};
console.log(JSON.stringify(result, null, 2));
process.exit(bad.length ? 1 : 0);
