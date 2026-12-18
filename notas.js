let sc = 0, st = 0, actx = null, cur = null, locked = false;

function getCtx() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function addScore(p) {
  sc += p; st++;
  document.getElementById('sc').textContent = sc;
  document.getElementById('st').textContent = st;
}

function resetStreak() {
  st = 0;
  document.getElementById('st').textContent = 0;
}

function setTab(t) {
  document.getElementById('tNotes').classList.toggle('active', t === 'notes');
  document.getElementById('tRhythm').classList.toggle('active', t === 'rhythm');
  document.getElementById('secNotes').classList.toggle('hidden', t !== 'notes');
  document.getElementById('secRhythm').classList.toggle('hidden', t !== 'rhythm');
  if (t === 'rhythm' && typeof nextRhythm === 'function') nextRhythm();
}

const N = [
  {k:'C',n:'Dó',s:-8,f:65.41,p:'7ª solta (Dó)',g:'b'},{k:'D',n:'Ré',s:-7,f:73.42,p:'7ª casa 2',g:'b'},
  {k:'E',n:'Mi',s:-6,f:82.41,p:'6ª solta',g:'b'},{k:'F',n:'Fá',s:-5,f:87.31,p:'6ª casa 1',g:'b'},
  {k:'G',n:'Sol',s:-4,f:98.00,p:'6ª casa 3',g:'b'},{k:'A',n:'Lá',s:-3,f:110.0,p:'5ª solta',g:'b'},
  {k:'B',n:'Si',s:-2,f:123.5,p:'5ª casa 2',g:'b'},{k:'C',n:'Dó',s:-1,f:130.8,p:'5ª casa 3',g:'b'},
  {k:'D',n:'Ré',s:0,f:146.8,p:'4ª solta',g:'b'},{k:'E',n:'Mi',s:1,f:164.8,p:'4ª casa 2',g:'b'},
  {k:'F',n:'Fá',s:2,f:174.6,p:'4ª casa 3',g:'t'},{k:'G',n:'Sol',s:3,f:196.0,p:'3ª solta',g:'t'},
  {k:'A',n:'Lá',s:4,f:220.0,p:'3ª casa 2',g:'t'},{k:'B',n:'Si',s:5,f:246.9,p:'2ª solta',g:'t'},
  {k:'C',n:'Dó',s:6,f:261.6,p:'2ª casa 1',g:'t'},{k:'D',n:'Ré',s:7,f:293.7,p:'2ª casa 3',g:'t'},
  {k:'E',n:'Mi',s:8,f:329.6,p:'1ª solta',g:'t'},{k:'F',n:'Fá',s:9,f:349.2,p:'1ª casa 1',g:'t'},
  {k:'G',n:'Sol',s:10,f:392.0,p:'1ª casa 3',g:'t'}
];

function tone(f, dur = 1.0) {
  try {
    const c = getCtx(), t = c.currentTime, o = c.createOscillator(), flt = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f;
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(950, t); flt.frequency.exponentialRampToValueAtTime(240, t + dur);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(flt); flt.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) {}
}

function playCur() { if (cur) tone(cur.f); }

function drawStaff(n) {
  const cv = document.getElementById('cvStaff'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 95, sp = 8, x = 185, y = y0 - (n.s - 1) * sp;
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(25, y0 - i * 16); ctx.lineTo(295, y0 - i * 16); ctx.stroke(); }
  ctx.fillStyle = '#0f172a'; ctx.font = '82px serif'; ctx.fillText('𝄞', 32, 102);
  if (n.s <= -1) {
    for (let s = -1; s >= n.s; s -= 2) {
      const ly = y0 - (s - 1) * sp;
      ctx.beginPath(); ctx.moveTo(x - 18, ly); ctx.lineTo(x + 18, ly); ctx.stroke();
    }
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.26);
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.lineWidth = 2; ctx.beginPath();
  if (n.s < 5) { ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y - 36); }
  else { ctx.moveTo(x - 8, y); ctx.lineTo(x - 8, y + 36); }
  ctx.stroke();
}

function nextNote() {
  locked = false;
  const fb = document.getElementById('fb');
  fb.textContent = 'Identifique a nota no pentagrama'; fb.className = 'fb';
  const m = document.getElementById('rng').value;
  const p = m === 'b' ? N.filter(x => x.g === 'b') : N;
  let c; do { c = p[Math.floor(Math.random() * p.length)]; } while (cur && c.s === cur.s && p.length > 1);
  cur = c; drawStaff(cur);
}

function ans(k) {
  if (locked) return;
  const fb = document.getElementById('fb');
  if (k === cur.k) {
    locked = true; addScore(10 + st * 2); tone(cur.f);
    fb.textContent = '✔ ' + cur.n + ' — ' + cur.p; fb.className = 'fb ok';
    setTimeout(nextNote, 850);
  } else {
    resetStreak(); fb.textContent = '✖ Tente novamente'; fb.className = 'fb err';
  }
}

nextNote();
