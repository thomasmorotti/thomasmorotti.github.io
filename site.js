/* What the visitor does is remembered only in their own browser, for the receipt. */
const shelf = {
  get(){ try{ return JSON.parse(localStorage.getItem('shelf')) || {} }catch(e){ return this.m || {} } },
  set(patch){ const s = {...this.get(), ...patch}; this.m = s; try{ localStorage.setItem('shelf', JSON.stringify(s)) }catch(e){} return s },
  add(key, name, value){ const s = this.get(); this.set({[key]: {...(s[key]||{}), [name]: value}}) }
};
const $ = (q, el=document) => el.querySelector(q);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if(document.body.dataset.case) shelf.add('cases', document.body.dataset.case, 1);

/* ---------- the shelf ---------- */
const jokes = ['60% passion, 40% teamwork','Thinks outside the box. Is in a box.','Results-driven. Results not included.','Proficient in Word','Dynamic. Do not shake.','My weakness? Perfectionism.','May contain a growth mindset','Fluent in buzzwords','Synergy, now with extra synergy','References on request','Fast-paced environment sold separately','Best before graduation'];
let j = 0;
document.querySelectorAll('.shelf').forEach(row => {
  const make = () => {
    const b = document.createElement('button');
    b.className = 'box'; b.type = 'button'; b.tabIndex = -1;
    b.innerHTML = '<span>Marketing student</span><small>Motivated. Passionate.</small>';
    b.onclick = () => {
      if(b.classList.contains('open')) return;
      b.classList.add('turn');
      setTimeout(() => { b.classList.add('open'); b.innerHTML = '<span></span>'; b.firstChild.textContent = jokes[j++ % jokes.length] }, calm ? 0 : 180);
      shelf.set({boxes: (shelf.get().boxes||0) + 1});
    };
    return b;
  };
  const p = $('.pbox', row);
  for(let i=0;i<(p?7:12);i++){ p ? row.prepend(make()) : row.append(make()) }
  if(p) for(let i=0;i<7;i++) row.append(make());
});
const pbox = $('.pbox');
const openBox = (e, el) => {
  shelf.set({opened:1});
  if(calm) return;
  e.preventDefault();
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'flood';
  f.style.setProperty('--x', r.left + r.width/2 + 'px'); f.style.setProperty('--y', r.top + r.height/2 + 'px');
  document.body.append(f);
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('go')));
  setTimeout(() => { $('#who').scrollIntoView({behavior:'instant'}); f.classList.add('bye'); $('#who h2').focus({preventScroll:true}) }, 560);
  setTimeout(() => f.remove(), 1200);
};
if(pbox){ pbox.onclick = e => openBox(e, pbox); $('#open').onclick = e => openBox(e, pbox) }

/* the eyes on the purple box follow the visitor */
const eyes = document.querySelectorAll('.eyes u');
if(eyes.length && !calm) addEventListener('pointermove', e => eyes.forEach(u => {
  const r = u.getBoundingClientRect(), x = e.clientX - r.left - r.width/2, y = e.clientY - r.top - r.height/2, d = Math.hypot(x, y) || 1, k = Math.min(r.width*.22, d/9);
  u.style.setProperty('--ex', x/d*k + 'px'); u.style.setProperty('--ey', y/d*k + 'px');
}), {passive:true});

/* ---------- segmentation ---------- */
const segs = {
  hiring: {
    name:'Recruiter', order:['mitochon','adidas','thesis'],
    lead:'Three cases, two minutes each. The result is on the price tag, so you can skip the rest if you are in a hurry.',
    tags:{mitochon:'I ran a summer bundle on my own: who to target, what to put in it, every email, the website.', adidas:'My idea, picked by the team for the adidas challenge at WU Vienna.', thesis:'My bachelor thesis: how startups build a brand when they have no money.'},
    answer:`<h3>The ten second version</h3><ul><li>MSc Marketing at WU Vienna, until 2028. Bachelor in Bologna, 110/110 cum laude.</li><li>Looking for a summer 2027 internship in brand management, anywhere in Europe. EU citizen, no work permit needed.</li><li>Italian, English (C1), intermediate French. German in progress.</li></ul><div class="row"><a class="btn tag" href="Thomas_Morotti_CV.pdf">Open my CV</a><a class="btn ghost" href="#contact">Contact me</a></div>`},
  marketer: {
    name:'Marketer', order:['adidas','mitochon','thesis'],
    lead:'You know how the trick works, so here is the thinking behind each case. I would love to know what you would have done differently.',
    tags:{mitochon:'Same season, half the days, one email flow per loyalty level. Here is what moved.', adidas:'Units per transaction as the main KPI, five guardrails, and one flaw I would fix next.', thesis:'Learnn and WeAreMarketers: same mindset, opposite roles for the founder.'},
    answer:`<p>Good, then we can talk shop. I moved the A/B test to the front of the shelf.</p><a class="btn tag" href="#cases">See the cases</a>`},
  curious: {
    name:'Curious human', order:['thesis','mitochon','adidas'],
    lead:'There is a small game in every box. Thirty seconds each, no sign-up, and you will accidentally learn some marketing.',
    tags:{mitochon:'Game: five customers, one inbox. Can you get them all to open?', adidas:'Game: try to buy a pair of socks. It is harder than it sounds.', thesis:'Game: grow a startup with exactly zero euros.'},
    answer:`<p>The best kind of visitor. I put the games first.</p><a class="btn tag" href="#cases">Show me the games</a>`}
};
function setSeg(k, quiet){
  const s = segs[k]; if(!s) return;
  document.querySelectorAll('.choices button').forEach(b => b.setAttribute('aria-pressed', b.dataset.seg === k));
  $('#lead').textContent = s.lead;
  const list = $('.items');
  s.order.forEach(id => { const it = $('#item-'+id); $('.claim', it).textContent = s.tags[id]; list.append(it); if(k==='curious') $('.more', it).textContent = 'Play the game'; else $('.more', it).textContent = 'Read the case'; it.href = id + '.html' + (k==='curious' ? '#play' : '') });
  $('.answer').innerHTML = s.answer;
  if(!quiet) shelf.set({seg:k});
}
if($('.choices')){
  document.querySelectorAll('.choices button').forEach(b => b.onclick = () => setSeg(b.dataset.seg));
  const was = shelf.get().seg; if(was) setSeg(was, true);
}

/* ---------- receipt ---------- */
const print = $('#print');
if(print) print.onclick = () => {
  const s = shelf.get(), names = {mitochon:'Case: Mitochon', adidas:'Case: adidas', thesis:'Case: thesis'}, games = {inbox:'Game: Beat the inbox', ab:'Game: A or B', zero:'Game: Zero budget'};
  const lines = [];
  if(s.boxes) lines.push([`Generic boxes turned`, s.boxes]);
  lines.push(['Purple box', s.opened ? 'opened' : 'noticed']);
  Object.keys(names).forEach(k => (s.cases||{})[k] && lines.push([names[k], 'read']));
  Object.keys(games).forEach(k => (s.games||{})[k] && lines.push([games[k], s.games[k]]));
  const r = document.createElement('div'); r.className = 'receipt'; r.setAttribute('role','status');
  r.innerHTML = '<h3>Thomas Morotti</h3><p class="c">Thanks for shopping</p><hr><div class="ls"></div><hr><div class="l t"><span>Total</span><span>1 marketer</span></div><hr><p class="seg"></p><div class="code" aria-hidden="true"></div>';
  lines.forEach(([a,b]) => { const l = document.createElement('div'); l.className='l'; l.append(Object.assign(document.createElement('span'),{textContent:a}), Object.assign(document.createElement('span'),{textContent:b})); $('.ls', r).append(l) });
  $('.seg', r).textContent = segs[s.seg]
    ? `You were just segmented. You told me "${segs[s.seg].name}", so I changed the order of the cases, the text next to them and what you saw first. This stays in your browser, nobody else sees it.`
    : 'You skipped the question at the start, so you got the default version. Go back, answer it, and watch the shelf change.';
  $('.printer').replaceChildren(r);
};

/* checkout belts: they move only on screen, can be stopped, and stay still (but scrollable) with reduced motion */
(function(){
  const sec=document.getElementById('belts'); if(!sec) return;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches, stop=document.getElementById('stop');
  let stopped=still;
  const seen=new Set(), sync=v=>{ if(seen.has(v)&&!stopped) v.play().catch(()=>{}); else v.pause(); };
  const vis=new IntersectionObserver(es=>es.forEach(e=>{ e.isIntersecting?seen.add(e.target):seen.delete(e.target); sync(e.target); }));
  const fill=()=>sec.querySelectorAll('.belt').forEach(b=>{
    const run=b.querySelector('.run'), set=run.firstElementChild, w=set.getBoundingClientRect().width;
    const need=Math.ceil(innerWidth/w)+1;
    while(run.children.length<need){ const c=set.cloneNode(true); c.setAttribute('aria-hidden','true'); run.append(c); c.querySelectorAll('video').forEach(v=>{v.muted=true;vis.observe(v);}); }
    b.style.setProperty('--w',w+'px'); b.style.setProperty('--t',Math.round(w/38)+'s'); b.classList.add('on');
  });
  sec.querySelectorAll('video').forEach(v=>{v.muted=true;vis.observe(v);});
  if(still){ sec.querySelectorAll('video').forEach(v=>v.controls=true); return; }
  fill(); addEventListener('resize',fill);
  new IntersectionObserver(e=>sec.classList.toggle('away',!e[0].isIntersecting)).observe(sec);
  stop.hidden=false;
  stop.onclick=()=>{ stopped=!stopped; sec.classList.toggle('stopped',stopped); stop.textContent=stopped?'Start the belts':'Stop the belts'; sec.querySelectorAll('video').forEach(sync); };
})();
