/* Three small games. Customers, shops and numbers are all made up. */
const G = document.querySelector('.game');
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild };
let started = false;
const paint = (...n) => {
  G.replaceChildren(...n);
  if(started && G.getBoundingClientRect().top < 70) G.scrollIntoView({block:'start'}); // keep the game in sight on phones
  started = true;
};
const focusIn = (q) => { const x = G.querySelector(q); if(x) x.focus({preventScroll:true}) };

/* ---------- 1. Beat the inbox ---------- */
function inbox(){
  const people = [
    {who:'Elena', bio:'Bought from you six times. Opens almost everything.', o:['The bundle is yours 24 hours before everyone else','Hi! Let us introduce ourselves','We miss you, Elena'], a:0, why:'She already likes you. Give her something other people do not get.'},
    {who:'Paul', bio:'Signed up yesterday. Has never bought anything.', o:['Your third bundle is waiting','Last 3 hours!','New here? Start with these two'], a:2, why:'He needs a first step, not a countdown.'},
    {who:'Aisha', bio:'Bought twice last summer. Silent since then.', o:['Welcome to the family!','Still using last summer\'s sunscreen? Check the date','Our story, chapter four'], a:1, why:'A useful reason to come back works harder than a hello.'},
    {who:'Jonas', bio:'Clicked on the bundle twice this week and did not buy. The offer ends tonight.', o:['The bundle ends at midnight','Happy Thursday from all of us','Discover our bundle'], a:0, why:'He knows the offer. The deadline is the only news left.'},
    {who:'Sofia', bio:'Bought the bundle this morning.', o:['Last chance to get the bundle!','Did you forget something?','On its way. Here is how to use all three'], a:2, why:'Stop selling to someone who just bought. Help her instead.'}
  ];
  let i = 0, res = [];
  const env = '<svg class="env" viewBox="0 0 30 22" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="19" fill="none" stroke="currentColor" stroke-width="3"/><path d="M2 3l13 10L28 3" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
  const bar = () => `<div class="bar"><span>Customer ${Math.min(i+1,5)} of 5</span><span class="dots" aria-label="${res.filter(Boolean).length} opened">${people.map((_,k)=>`<i class="${k<res.length?(res[k]?'ok':'ko'):''}"></i>`).join('')}</span></div>`;
  const round = () => {
    const p = people[i];
    const m = el(`<div class="mid"><h3 tabindex="-1">${p.who}</h3><p>${p.bio}</p><b>Which subject line do you send?</b><div class="opts">${p.o.map(x=>`<button type="button">${env}<span>${x}</span></button>`).join('')}</div><p class="say2" role="status"></p></div>`);
    paint(el(bar()), m); if(i) focusIn('h3');
    m.querySelectorAll('.opts button').forEach((b,k) => b.onclick = () => {
      const ok = k===p.a; res.push(ok);
      m.querySelectorAll('.opts button').forEach((x,n) => { x.disabled = true; if(n===p.a) x.classList.add('yes'); else if(n===k) x.classList.add('no') });
      G.firstChild.replaceWith(el(bar()));
      m.querySelector('.say2').innerHTML = `<b>${ok?'Opened.':'Straight to the bin.'}</b> ${p.why}`;
      const n = el(`<button class="btn" type="button">${i<4?'Next customer':'See the campaign report'}</button>`);
      n.onclick = () => { i++; i<5 ? round() : end() }; m.append(n); n.focus({preventScroll:true});
    });
  };
  const end = () => {
    const s = res.filter(Boolean).length; shelf.add('games','inbox',s+'/5');
    const t = s===5?'Five out of five. Are you looking for a job, or offering one?':s>=3?'Solid campaign. The ones you missed got the right email for somebody else.':'Rough inbox. Try again and read who they are before you read the subject lines.';
    const e = el(`<div class="mid"><h3 tabindex="-1">${s} of 5 emails opened</h3><p>${t}</p><p>This is the idea behind the real campaign above: the same offer, written differently for people who love you, people who are new and people who left.</p><button class="btn" type="button">Play again</button></div>`);
    e.querySelector('button').onclick = () => { i=0; res=[]; round() };
    paint(e); focusIn('h3');
  };
  round();
}

/* ---------- 2. A or B? The visitor is the test ---------- */
function ab(){
  const first = Math.random()<.5 ? 'A' : 'B', order = [first, first==='A'?'B':'A'], out = {};
  let turn = 0;
  const intro = () => {
    const e = el(`<div class="mid"><h3>Buy the shoes. Then add socks.</h3><p>You will do it twice, in two versions of the same shop. I count your clicks and your seconds. A coin flip decides which version you get first, like in a real test.</p><button class="btn" type="button">Start with version ${order[0]}</button></div>`);
    e.querySelector('button').onclick = run; paint(e);
  };
  const run = () => {
    const v = order[turn]; let clicks = 0, t0 = 0, bag = 0;
    const g = el(`<div class="mid"><div class="bar" style="width:100%"><span>Version ${v}</span><span class="n">0 clicks</span></div><div class="shop"><div class="sb"><span>Sole Shop</span><span class="bg">Bag: 0</span></div><div class="in"></div></div></div>`);
    paint(g);
    const box = g.querySelector('.in'), n = g.querySelector('.n');
    const show = (html) => { box.innerHTML = html };
    const click = () => { clicks++; n.textContent = clicks + (clicks===1?' click':' clicks') };
    const on = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => { click(); f(b) });
    const put = () => { bag++; g.querySelector('.bg').textContent = 'Bag: '+bag };
    const done = () => { out[v] = {clicks, s:((performance.now()-t0)/1000)}; turn++; turn<2 ? mid() : end() };
    show('<h3>Everyday runner</h3><p>Size 43, already selected.</p><button class="hot">Add shoes to bag</button>');
    box.querySelector('button').onclick = () => { put(); t0 = performance.now(); v==='A' ? A1() : B1() };
    const A1 = () => { show('<h3>Added! Want to join our club?</h3><p>Get news, news and more news.</p><button class="hot j">Join for free</button><button class="x">Close</button>'); on('.x',A2); on('.j',b=>{ b.textContent='You came for socks, remember?'; b.disabled = true }) };
    const A2 = () => { show('<h3>Everyday runner</h3><p>Shoes are in your bag. The socks are somewhere below.</p><button>You may also like</button>'); on('button',A3) };
    const A3 = () => { show('<h3>You may also like</h3>'+['White socks','Whiter socks','Off-white socks'].map(x=>`<div class="line"><span>${x}</span><button>View</button></div>`).join('')); on('button',A4) };
    const A4 = () => { show('<h3>Socks</h3><p>Please select a size.</p><button>Choose size</button>'); on('button',A5) };
    const A5 = (m) => { show(`<h3>Choose size</h3><p>${typeof m==='string'?m:'S 35 to 38, M 39 to 42, L 43 to 46, XL 47 and up. What was your shoe size again?'}</p><div class="sz">${['S','M','L','XL'].map(x=>`<button>${x}</button>`).join('')}</div>`); on('button',b => b.textContent==='L' ? A6() : A5(b.textContent+' will not fit a size 43. L covers 43 to 46.')) };
    const A6 = () => { show('<h3>Socks, size L</h3><p>Nearly there.</p><button class="hot">Add to bag</button>'); on('button',()=>{ put(); A7() }) };
    const A7 = () => { show('<h3>Added!</h3><button class="hot">Go to bag</button>'); on('button',done) };
    const B1 = () => { show('<h3>Added! These match.</h3><p>Already in your size.</p><div class="line"><span><b>Socks</b>, size L</span><button class="hot">Add</button></div>'); on('button',()=>{ put(); done() }) };
  };
  const mid = () => { const v = order[0], e = el(`<div class="mid"><h3 tabindex="-1">Version ${v}: ${out[v].clicks} ${out[v].clicks===1?'click':'clicks'}, ${out[v].s.toFixed(1)} seconds</h3><p>Same socks, same shoes. Now the other version.</p><button class="btn" type="button">Try version ${order[1]}</button></div>`); e.querySelector('button').onclick = run; paint(e); focusIn('h3') };
  const end = () => {
    const c = k => `<div class="${k==='B'?'w':''}">Version ${k}<span class="big">${out[k].clicks} ${out[k].clicks===1?'click':'clicks'}</span>${out[k].s.toFixed(1)} seconds</div>`;
    shelf.add('games','ab',out.A.clicks+' vs '+out.B.clicks);
    const e = el(`<div class="mid"><h3 tabindex="-1">Your result</h3><div class="vs">${c('A')}${c('B')}</div><b>Be honest. In version A, would you have bought the socks?</b><div class="opts"><button type="button">No, I would have left with the shoes</button><button type="button">Yes, I really like socks</button></div><p class="say2" role="status"></p></div>`);
    e.querySelectorAll('.opts button').forEach((b,k) => b.onclick = () => {
      e.querySelectorAll('.opts button').forEach(x => x.disabled = true); b.classList.add('yes');
      e.querySelector('.say2').innerHTML = (k?'Respect. ':'That is the problem my team worked on. ') + 'But you are one person, so this proves nothing yet. A real test needs a large random sample and a plan for what could go wrong.';
      const r = el('<button class="btn" type="button">Play again</button>'); r.onclick = ab; e.append(r);
    });
    paint(e); focusIn('h3');
  };
  intro();
}

/* ---------- 3. Zero budget ---------- */
function zero(){
  const steps = [
    {q:'You want to teach people to cook online. You have zero euros. It is Monday.', o:[
      ['Write a 40 page business plan', s=>{s.e-=20}, 'Lovely plan. No customer has read it.'],
      ['Sell the course before you make it, with a one page offer', s=>{s.c+=40;s.p++;s.e-=10}, 'Forty people pay. Now you know that somebody wants it.'],
      ['Start a blog and post one good recipe a day', s=>{s.c+=15;s.m++;s.e-=10}, 'Slow start. But people find you while searching, for free, and they come back.']]},
    {q:'The first customers complain: the recipes take too long.', o:[
      ['Rewrite them this weekend', s=>{s.c+=40;s.p++;s.e-=15}, 'Tired eyes, better product. They tell a friend.'],
      ['Redesign the logo', s=>{s.e-=15}, 'Great logo. The lasagne still takes three hours.'],
      ['Open a group where customers share shortcuts', s=>{s.c+=50;s.m++;s.e-=10}, 'They solve it for each other, and invite their friends to watch.']]},
    {q:'The first profits are in. What do you do with them?', o:[
      ['Put everything back into the product', s=>{s.c+=90;s.p++;s.eur=0}, 'No holiday this year. But the product now sells itself a little.'],
      ['Host a small dinner for your customers', s=>{s.c+=90;s.m++;s.eur*=.5}, 'Thirty people, one kitchen, and photos everywhere the next day.'],
      ['Rent an office with a ping pong table', s=>{s.eur=0;s.e-=10}, 'You play alone. You lose.']]},
    {q:'An investor offers 500,000 euros for 30% of the company.', o:[
      ['No thanks, my customers are paying for this', s=>{s.e-=5}, 'She says you will regret it. You go back to the kitchen.'],
      ['Take the money', s=>{s.inv=1}, 'Congratulations.'],
      ['Ask for advice instead of money', s=>{s.c+=60}, 'One coffee, three introductions. Cheapest deal of the year.']]},
    {q:'People trust you more than they trust the brand. What now?', o:[
      ['Teach the team to run it without me', s=>{s.p+=2;s.e+=15}, 'Painful for a month. Then you take a Friday off.'],
      ['Become the face of it', s=>{s.m+=2;s.c+=80;s.e-=10}, 'Strangers greet you at the supermarket.'],
      ['Pay a celebrity to do it', s=>{s.eur=0}, 'One story, 24 hours, all your cash.']]}
  ];
  let s = {c:0,eur:0,e:100,p:0,m:0}, i = 0;
  const bar = () => el(`<div class="bar"><span>Customers: ${s.c}</span><span>Cash: €${Math.round(s.eur)}</span><span>Your energy: ${Math.max(0,s.e)}%</span></div>`);
  const step = () => {
    const x = steps[i], m = el(`<div class="mid"><h3 tabindex="-1">${x.q}</h3><div class="opts">${x.o.map(o=>`<button type="button">${o[0]}</button>`).join('')}</div><p class="say2" role="status"></p></div>`);
    paint(bar(), m); if(i) focusIn('h3');
    m.querySelectorAll('.opts button').forEach((b,k) => b.onclick = () => {
      m.querySelectorAll('.opts button').forEach(y => y.disabled = true); b.classList.add('yes');
      x.o[k][1](s); s.eur += s.c*5; G.firstChild.replaceWith(bar());
      m.querySelector('.say2').textContent = x.o[k][2];
      const last = i===4 || s.inv, n = el(`<button class="btn" type="button">${last?'See what you built':'Next month'}</button>`);
      n.onclick = () => { i++; last ? end() : step() }; m.append(n); n.focus({preventScroll:true});
    });
  };
  const end = () => {
    let t, d, r;
    if(s.inv){ r='sold 30%'; t='You took the money'; d='A fair choice. It buys speed and more tests, but it does not find customers for you. It also ends the game, because my thesis was about the people who said no.' }
    else if(s.e<=30 || s.c<60){ r='burned out'; t='Out of steam'; d='Lots of effort went into things customers never saw. With no budget, the only question that counts is what a customer would notice.' }
    else if(s.p>=s.m){ r='product path'; t='You built a product company'; d='The product carries the brand, so you can slowly step back. That is the road Learnn is on in my thesis.' }
    else { r='community path'; t='You built a community'; d='You are the brand. It grows fast and costs almost nothing, but it is hard to leave. That is the road of WeAreMarketers in my thesis.' }
    shelf.add('games','zero',r);
    const e = el(`<div class="mid"><h3 tabindex="-1">${t}</h3><p>${d}</p><p>There is more than one good ending. Try to find the other one.</p><button class="btn" type="button">Play again</button></div>`);
    e.querySelector('button').onclick = zero; paint(bar(), e); focusIn('h3');
  };
  step();
}
({inbox, ab, zero})[G.dataset.game]();
