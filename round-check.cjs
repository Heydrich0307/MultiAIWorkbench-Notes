'use strict';
// Standalone synthetic example. No imports, DOM, network or private app.
(() => {
  const rows = [];
  for (let i=0; i<250; i++) {
    const a = 'a'+i, b = 'b'+i;
    rows.push(
      {kind:'question', round:a, minutes:45},
      {kind:'question', round:b, minutes:30},
      {kind:'answer', round:b, expected:4*i+1},
      {kind:'answer', round:a, expected:4*i}
    );
  }
  // Include the cost of building the index in every pass.
  function scan(data) {
    const out = [];
    for (let i=0; i<data.length; i++) {
      const row = data[i];
      if (row.kind !== 'answer') continue;
      let found = -1;
      for (let j=0; j<i; j++) {
        if (data[j].kind !== 'question' || !row.round || data[j].round !== row.round) continue;
        if (found !== -1) { found = -1; break; }
        found = j;
      }
      out.push(found);
    }
    return out;
  }
  function index(data) {
    const byRound = new Map(), out = [];
    for (let i=0; i<data.length; i++) {
      const {kind, round} = data[i];
      if (kind === 'question' && round) byRound.set(round, byRound.has(round) ? -1 : i);
      if (kind === 'answer') out.push(byRound.get(round) ?? -1);
    }
    return out;
  }
  const edge = [
    {kind:'question'}, {kind:'answer',expected:-1},
    {kind:'answer',round:'X',expected:-1},
    {kind:'question',round:'X'}, {kind:'question',round:'X'},
    {kind:'answer',round:'X',expected:-1}
  ];
  for (const data of [rows,edge]) {
    const want = data.filter(x=>x.kind==='answer').map(x=>x.expected);
    for (const fn of [scan,index]) {
      if (JSON.stringify(fn(data)) !== JSON.stringify(want)) throw Error('Mismatch: '+fn.name);
    }
  }
  const now = typeof performance !== 'undefined' ? ()=>performance.now() : ()=>Date.now();
  const loops = 100, samples = {scan:[],index:[]};
  let check = 0;
  for (let i=-2; i<9; i++) {
    for (const fn of (i%2 ? [index,scan] : [scan,index])) {
      const t = now();
      for (let n=0; n<loops; n++) check += fn(rows)[n%500];
      const elapsed = now()-t;
      if (i>=0) samples[fn.name].push(elapsed);
    }
  }
  const median = a=>a.slice().sort((a,b)=>a-b)[4];
  console.log(JSON.stringify({rows:rows.length, answers:500, cases:503, loops, check,
    unit:'ms per 100 passes', median:{scan:median(samples.scan),index:median(samples.index)}, samples}));
})();
