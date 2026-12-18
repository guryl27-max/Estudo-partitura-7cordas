let sc = 0, st = 0, actx = null;

function getCtx() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function addScore(p) {
  sc += p;
  st++;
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
  if (t === 'rhythm' && !curRhythm) nextRhythm();
}

const N = [
  {k:'C',n:'Dó',s:-8,f:65.41,p:'7ª solta (Dó)',g:'b'},
  {k:'D',n:'Ré',s:-7,f:73.42,p:'7ª casa 2',g:'b'},
  {k:'E',n:'Mi',s:-6,f:82.41,p:'6ª solta',g:'b'},
  {k:'F',n:'Fá',s:-5,f:87.31,p:'6ª casa 1',g:'b'},
  {k:'G',n:'Sol',s:-4,f:98.00,p:'6ª casa 3',g:'b'},
  {k:'A',n:'Lá',s:-3,f:110.0,p:'5ª solta',g:'b'},
  {k:'B',n:'Si',s:-2,f:123.5,p:'5ª casa 2',g:'b'},
  {k:'C',n:'Dó',s:-1,f:130.8,p:'5ª casa 3',g:'b'},
  {k:'D',n:'Ré',s:0,f:146.8,p:'4ª solta',g:'b'},
  {k:'E',n:'Mi',s:1,f:164.8,p:'4ª casa 2',g:'b'},
  {k:'F',n:'Fá',s:2,f:174.6,p:'4ª casa 3',g:'t'},
  {k:'G',n:'Sol',s:3,f:196.0,p:'3ª solta',g:'t'},
  {k:'A',n:'Lá',s:4,f:220.0,p:'3ª casa 2',g:'t'},
  {k:'B',n:'Si',s:5,f:246.9,p:'2ª solta',g:'t'},
  {k:'C',n:'Dó',s:6,f:261.6,p:'2ª casa 1',g:'t'},
  {k:'D',n:'Ré',s:7,f:293.7,p:'2ª casa 3',g:'t'},
  {k:'E',n:'Mi',s:8,f:329.6,p:'1ª solta',g:'t'},
  {k:'F',n:'Fá',s:9,f:349.2,p:'1ª casa 1',g:'t'},
  {k:'G',n:'Sol',s:10,f:392.0,p:'1ª casa 3',g:'t'}
];

let cur = null, locked = false;

function tone(f, dur = 1.0) {
  try {
    const c = getCtx(), t = c.currentTime;
    const o = c.createOscillator(), flt = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f;
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(950, t);
    flt.frequency.exponentialRampToValueAtTime(240, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.45, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(flt);
    flt.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch (e) {}
}

function playCur() {
  if (cur) tone(cur.f);
}

function drawStaff(n) {
  const cv = document.getElementById('cvStaff'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 95, sp = 8, x = 185, y = y0 - (n.s - 1) * sp;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(25, y0 - i * 16);
    ctx.lineTo(295, y0 - i * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#0f172a';
  ctx.font = '82px serif';
  ctx.fillText('𝄞', 32, 102);
  if (n.s <= -1) {
    for (let s = -1; s >= n.s; s -= 2) {
      const ly = y0 - (s - 1) * sp;
      ctx.beginPath();
      ctx.moveTo(x - 18, ly);
      ctx.lineTo(x + 18, ly);
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.26);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (n.s < 5) {
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 8, y - 36);
  } else {
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x - 8, y + 36);
  }
  ctx.stroke();
}

function nextNote() {
  locked = false;
  const fb = document.getElementById('fb');
  fb.textContent = 'Identifique a nota no pentagrama';
  fb.className = 'fb';
  const m = document.getElementById('rng').value;
  const p = m === 'b' ? N.filter(x => x.g === 'b') : N;
  let c;
  do {
    c = p[Math.floor(Math.random() * p.length)];
  } while (cur && c.s === cur.s && p.length > 1);
  cur = c;
  drawStaff(cur);
}

function ans(k) {
  if (locked) return;
  const fb = document.getElementById('fb');
  if (k === cur.k) {
    locked = true;
    addScore(10 + st * 2);
    tone(cur.f);
    fb.textContent = '✔ ' + cur.n + ' — ' + cur.p;
    fb.className = 'fb ok';
    setTimeout(nextNote, 850);
  } else {
    resetStreak();
    fb.textContent = '✖ Tente novamente';
    fb.className = 'fb err';
  }
}

const CELLS_1 = [
  {hits:[0], sym:'q'},
  {hits:[0, 0.5], sym:'ee'},
  {hits:[], sym:'r'},
  {hits:[0, 0.5, 0.75], sym:'ess'},
  {hits:[0, 0.25, 0.5], sym:'sse'}
];
const SYNC_2 = {hits:[0, 0.5, 1.5], sym:'sync'};

let curRhythm = null, isRecording = false, recordStart = 0, userTaps = new Array(), timers = new Array();

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = new Array();
}

function clickSound(acc = false) {
  const c = getCtx(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.frequency.value = acc ? 1100 : 750;
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + 0.07);
}

function nextRhythm() {
  clearTimers();
  isRecording = false;
  const beats = parseInt(document.getElementById('meter').value, 10);
  let cells = new Array(), expected = new Array(), offset = 0;
  if (beats === 2 && Math.random() < 0.45) {
    cells.push(SYNC_2);
    expected = [0, 0.5, 1.5];
  } else {
    for (let b = 0; b < beats; b++) {
      const c = CELLS_1[Math.floor(Math.random() * CELLS_1.length)];
      cells.push(c);
      c.hits.forEach(h => expected.push(offset + h));
      offset += 1;
    }
    if (expected.length === 0) return nextRhythm();
  }
  curRhythm = {beats, cells, expected};
  drawRhythm(beats, cells);
  const rfb = document.getElementById('rfb');
  rfb.textContent = 'Ouça o padrão ou clique em "Valendo" para praticar';
  rfb.className = 'fb';
}

function drawRhythm(beats, cells) {
  const cv = document.getElementById('cvRhythm'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 80);
  ctx.lineTo(300, 80);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px system-ui';
  ctx.fillText(String(beats), 28, 74);
  ctx.fillText('4', 28, 98);

  const note = nx => {
    ctx.save();
    ctx.translate(nx, 80);
    ctx.rotate(-0.26);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nx + 6, 80);
    ctx.lineTo(nx + 6, 46);
    ctx.stroke();
  };
  const beam = (x1, x2, y, w) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  };

  let x = 68, step = beats === 2 ? 112 : 56;
  cells.forEach(c => {
    if (c.sym === 'q') note(x + 20);
    else if (c.sym === 'r') { ctx.font = '28px serif'; ctx.fillText('𝄽', x + 14, 88); }
    else if (c.sym === 'ee') { note(x + 10); note(x + 40); beam(x + 16, x + 46, 46, 4); }
    else if (c.sym === 'ess') { note(x + 6); note(x + 32); note(x + 50); beam(x + 12, x + 56, 46, 4); beam(x + 38, x + 56, 52, 3); }
    else if (c.sym === 'sse') { note(x + 6); note(x + 24); note(x + 50); beam(x + 12, x + 56, 46, 4); beam(x + 12, x + 30, 52, 3); }
    else if (c.sym === 'sync') {
      note(x + 15); beam(x + 21, x + 31, 48, 3);
      note(x + 75);
      note(x + 145); beam(x + 151, x + 161, 48, 3);
    }
    x += step;
  });
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(298, 60);
  ctx.lineTo(298, 100);
  ctx.stroke();
}

function playRhythmDemo() {
  if (!curRhythm) return;
  clearTimers();
  isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm, beats = curRhythm.beats;
  const rfb = document.getElementById('rfb');
  for (let i = 0; i < beats * 2; i++) {
    timers.push(setTimeout(() => {
      clickSound(i % beats === 0);
      rfb.textContent = i < beats ? 'Contagem: ' + (i + 1) + '...' : 'Ouvindo: tempo ' + ((i % beats) + 1);
      rfb.className = 'fb warn';
    }, i * beatMs));
  }
  curRhythm.expected.forEach(pos => {
    timers.push(setTimeout(() => tone(130.8, 0.28), (beats + pos) * beatMs));
  });
  timers.push(setTimeout(() => {
    rfb.textContent = 'Sua vez! Clique em "Valendo"';
    rfb.className = 'fb';
  }, (beats * 2 + 0.3) * beatMs));
}

function startRhythmTest() {
  if (!curRhythm) return;
  clearTimers();
  userTaps = new Array();
  isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm, beats = curRhythm.beats;
  const rfb = document.getElementById('rfb');
  for (let i = 0; i < beats; i++) {
    timers.push(setTimeout(() => {
      clickSound(i === 0);
      rfb.textContent = 'Prepare-se: ' + (i + 1) + '...';
      rfb.className = 'fb warn';
    }, i * beatMs));
  }
  timers.push(setTimeout(() => {
    isRecording = true;
    recordStart = performance.now();
    for (let b = 0; b < beats; b++) {
      timers.push(setTimeout(() => {
        clickSound(b === 0);
        rfb.textContent = '🔥 BATA AGORA! Tempo ' + (b + 1);
      }, b * beatMs));
    }
    timers.push(setTimeout(evaluateRhythm, (beats + 0.35) * beatMs));
  }, beats * beatMs));
}

function registerTap() {
  tone(65.41, 0.22);
  if (isRecording) userTaps.push(performance.now() - recordStart);
}

function evaluateRhythm() {
  isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm;
  const expMs = curRhythm.expected.map(p => p * beatMs);
  const rfb = document.getElementById('rfb');
  if (userTaps.length !== expMs.length) {
    resetStreak();
    rfb.textContent = '✖ Você bateu ' + userTaps.length + ' notas, mas o compasso tem ' + expMs.length + '. Tente de novo!';
    rfb.className = 'fb err';
    return;
  }
  let maxErr = 0;
