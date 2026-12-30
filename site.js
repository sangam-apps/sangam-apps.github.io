'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

/* The examples: what each source says, and what it means once joined. */
const SCENES = {
  trip: { notes: [['Mail', 'Flight 6E 482 now leaves at 09:40'], ['Calendar', 'Client workshop, Pune, 11:00'], ['WhatsApp', 'Asha: I’ll pick you up at 9'], ['Slack', 'Workshop room is confirmed']],
    title: 'You’d land after the workshop starts', text: 'The new flight lands at 11:25. The workshop is at 11:00, and Asha still expects you at 9.', act: 'Write to Asha', note: 'Nothing is sent until you say yes', done: 'The draft is ready: “My flight moved. I land at 11:25.” It waits for your yes.' },
  door: { notes: [['Unknown number', 'I am at the gate'], ['Orders', 'Your rider is Ravi, 98••• ••410'], ['Gate camera', 'A person with a box, 17:42'], ['Family chat', 'Is dinner on its way?']],
    title: 'It’s Ravi with your dinner', text: 'The number that wrote to you is the rider’s number on today’s order, and the camera sees someone with a box.', act: 'How do you know?', note: 'Joined on your Mac', done: 'The message and the order share one phone number. The camera saw a person at the same time.' },
  promise: { notes: [['Mail', 'Asha: could you send the budget?'], ['WhatsApp', 'Asha: and a photo of the contract'], ['Calendar', 'Asha Rao, 15:00'], ['Slack', 'You: budget is ready, will share']],
    title: 'Two things are open with Asha', text: 'You meet her at 15:00. She’s waiting for the budget, which is ready, and for a photo of the contract.', act: 'Draft the budget mail', note: 'Nothing is sent until you say yes', done: 'The draft is ready with the budget mentioned. It waits for your yes.' },
};
let scene = 'trip', since = 0;
function show(id) {
  const s = SCENES[id]; scene = id; since = performance.now();
  $$('.pick button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === id));
  $('#notes').replaceChildren(...s.notes.map(([a, b], i) => { const li = el('li'); li.style.animationDelay = `${i * 90}ms`; li.append(el('b', a), el('span', b)); return li; }));
  const a = $('#answer'); a.classList.remove('new'); void a.offsetWidth; a.classList.add('new');
  $('h2', a).textContent = s.title; $('p', a).textContent = s.text; $('[data-act]', a).textContent = s.act; $('.act span', a).textContent = s.note; $('[data-act]', a).hidden = false;
  if (calm.matches) draw(0);
}
$$('.pick button').forEach((b) => { b.onclick = () => show(b.dataset.s); });
$('[data-act]').onclick = (e) => { e.target.hidden = true; $('#answer .act span').textContent = SCENES[scene].done; };

/* The river: one stream from each note, meeting where the answer is. */
const cv = $('#river'), cx = cv.getContext('2d'), HUE = ['#3fb1ba', '#7fd0c3', '#e8d6ac', '#f0a24a']; let W = 0, H = 0, seen = true;
const at = (p0, p1, p2, p3, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); };
function size() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); if (calm.matches) draw(0); }
function draw(now) {
  const o = cv.getBoundingClientRect(), a = $('#answer'), ar = a.getBoundingClientRect(), end = [ar.left - o.left + ar.width / 2, a.offsetTop + $('.stage').offsetTop + 6];
  const t = now / 1000, grow = calm.matches ? 1 : Math.min(1, (performance.now() - since) / 900);
  cx.clearRect(0, 0, W, H);
  $$('#notes li').forEach((li, i) => {
    const r = li.getBoundingClientRect(), p0 = [r.left - o.left + r.width / 2, r.bottom - o.top - 4], dy = end[1] - p0[1];
    for (let k = -4; k <= 4; k++) {
      const sway = Math.sin(t * 0.7 + i * 1.7 + k * 0.5) * 16, p1 = [p0[0] + k * 9 + sway, p0[1] + dy * 0.55], p2 = [end[0] + k * 7 + (p0[0] - end[0]) * 0.12 - sway, end[1] - dy * 0.42], p3 = [end[0] + k * 2.2, end[1]];
      cx.beginPath(); for (let u = 0; u <= grow; u += 0.04) { const q = at([p0[0] + k * 6, p0[1]], p1, p2, p3, u); u ? cx.lineTo(...q) : cx.moveTo(...q); }
      cx.strokeStyle = HUE[i % 4]; cx.globalAlpha = 0.34 - Math.abs(k) * 0.055; cx.lineWidth = 1.6; cx.stroke();
      if (k % 2 === 0) { const u = (t * 0.22 + i * 0.23 + k * 0.11 + 10) % 1; if (u < grow) { const q = at([p0[0] + k * 6, p0[1]], p1, p2, p3, u); cx.globalAlpha = 0.9 * Math.sin(Math.PI * u); cx.fillStyle = HUE[i % 4]; cx.beginPath(); cx.arc(q[0], q[1], 2.4, 0, 7); cx.fill(); } }
    }
  });
  cx.globalAlpha = 1;
}
function loop(now) { if (seen && !document.hidden && !calm.matches) draw(now); requestAnimationFrame(loop); }
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(cv); new ResizeObserver(size).observe(cv);
since = performance.now(); size(); requestAnimationFrame(loop);

/* Lens: why is this here? */
$$('#lens [data-why]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => { $$('#lens [data-why]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#because').textContent = b.dataset.why; }; });

/* SangamServe: the task mesh. */
const DOTS = { room: ['Confirm the room', 296, 196, 15, '#f0a24a'], asha: ['Asha Rao', 398, 128, 11, '#7fd0c3'], flight: ['Flight to Pune', 160, 116, 12, '#3fb1ba'], shop: ['Client workshop', 292, 52, 11, '#3fb1ba'], hotel: ['Hotel Aurora', 134, 262, 11, '#3fb1ba'], dentist: ['Dentist', 476, 236, 10, '#3fb1ba'], budget: ['Budget review', 392, 318, 11, '#3fb1ba'] };
const LINES = [['room', 'hotel', 'The room to confirm is at Hotel Aurora.'], ['flight', 'hotel', 'Same trip: you land in Pune, then check in.'], ['flight', 'shop', 'The flight takes you to the workshop.'], ['asha', 'shop', 'Asha is coming to the workshop.'], ['asha', 'room', 'Asha asked about the room.'], ['budget', 'dentist', 'These clash: both are on Monday at 11:30.', 1], ['asha', 'budget', 'Asha is waiting for the budget.']];
const NS = 'http://www.w3.org/2000/svg', svg = $('#mesh'), S = (tag, o, into = svg) => { const e = document.createElementNS(NS, tag); for (const k in o) e.setAttribute(k, o[k]); into.append(e); return e; };
[[90, 60], [180, 122], [262, 178]].forEach(([rx, ry]) => S('ellipse', { cx: 288, cy: 190, rx, ry, class: 'ring' }));
const lines = LINES.map(([a, b, , bad]) => S('line', { x1: DOTS[a][1], y1: DOTS[a][2], x2: DOTS[b][1], y2: DOTS[b][2], class: bad ? 'clash' : '' }));
const dots = {}; for (const id in DOTS) {
  const [name, x, y, r, fill] = DOTS[id], g = dots[id] = S('g', { tabindex: 0, role: 'button', 'aria-label': name });
  S('circle', { cx: x, cy: y, r: 26, fill: 'transparent' }, g); S('circle', { cx: x, cy: y, r, fill }, g); S('text', { x, y: y + r + 19 }, g).textContent = name;
  const on = () => { const mine = LINES.filter((l) => l[0] === id || l[1] === id), near = new Set([id, ...mine.flatMap((l) => [l[0], l[1]])]);
    for (const d in dots) dots[d].classList.toggle('faint', !near.has(d)); LINES.forEach((l, i) => lines[i].classList.toggle('faint', !mine.includes(l))); $('#meshsay').textContent = mine.map((l) => l[2]).join(' '); };
  g.onpointerenter = on; g.onfocus = on; g.onclick = on;
}
svg.onpointerleave = () => { $$('.faint', svg).forEach((e) => e.classList.remove('faint')); };

/* Stage: ask it something. */
const chat = $('#chat'), REPLY = {
  'What’s waiting on me?': 'Two things. The travel desk needs your room category by Friday, and Asha is waiting for the budget.',
  'Tell Asha I’m late': 'I’d send this on WhatsApp: “Running late, I land at 11:25.” Shall I?',
  'What’s next?': 'Your flight to Pune, tomorrow at 09:40. Leave by 07:30 to be there in time.' };
const say = (text, cls) => { const p = el('p', text, cls); chat.append(p); chat.scrollTop = chat.scrollHeight; return p; };
let busy = 0;
$$('#asks button').forEach((b) => { b.onclick = () => { const q = b.textContent, mine = ++busy; $$('button', chat).forEach((x) => x.remove()); say(q, 'me');
  setTimeout(() => { if (mine !== busy) return; const p = say(REPLY[q], 'it');
    if (/Shall I/.test(REPLY[q])) { const row = el('span'), yes = el('button', 'Yes, send it'), no = el('button', 'Not now'); row.style.display = 'block'; row.append(yes, no); p.append(row); chat.scrollTop = chat.scrollHeight;
      yes.onclick = () => { row.remove(); say('Yes, send it', 'me'); say('Sent. I’ve kept a note that you agreed.', 'it'); }; no.onclick = () => { row.remove(); say('Not now', 'me'); say('All right. Nothing was sent.', 'it'); }; } }, 450); }; });

/* The download: its address is set when the site is published (data-href on the button). */
$('#get').onclick = (e) => { const h = e.currentTarget.dataset.href; if (h) location.href = h; else $('#getsay').textContent = 'This is a preview, so the download isn’t connected yet.'; };
