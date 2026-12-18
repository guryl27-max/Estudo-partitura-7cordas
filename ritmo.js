const CELLS_1 = [
  {hits:[0],sym:'q'}, {hits:[0,0.5],sym:'ee'}, {hits:[],sym:'r'},
  {hits:[0,0.5,0.75],sym:'ess'}, {hits:[0,0.25,0.5],sym:'sse'}
];
const SYNC_2 = {hits:[0,0.5,1.5],sym:'sync'};
let curRhythm = null, isRecording = false, recordStart = 0, userTaps = [], timers = [];

function clearTimers() { timers.forEach(clearTimeout); timers = []; }

function clickSound(acc = false) {
  const c = getCtx(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.frequency.value = acc ? 1100 : 750;
  g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.07);
}

function nextRhythm() {
  clearTimers(); isRecording = false;
  const beats = parseInt(document.getElementById('meter').value, 10);
  let cells = [], expected = [], offset = 0;
  if (beats === 2 && Math.random() < 0.45) {
    cells.push(SYNC_2); expected = [0, 0.5, 1.5];
  } else {
    for (let b = 0; b < beats; b++) {
      const c = CELLS_1[Math.floor(Math.random() * CELLS_1.length)];
      cells.push(c); c.hits.forEach(h => expected.push(offset + h)); offset += 1;
    }
    if (expected.length === 0) return nextRhythm();
  }
  curRhythm = {beats, cells, expected}; drawRhythm(beats, cells);
  const rfb = document.getElementById('rfb');
  rfb.textContent = 'Ouça o padrão ou clique em "Valendo" para praticar'; rfb.className = 'fb';
}

function drawRhythm(beats, cells) {
  const cv = document.getElementById('cvRhythm'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(20, 80); ctx.lineTo(300, 80); ctx.stroke();
  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px system-ui';
  ctx.fillText(String(beats), 28, 74); ctx.fillText('4', 28, 98);
  const note = nx => {
    ctx.save(); ctx.translate(nx, 80); ctx.rotate(-0.26);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(nx + 6, 80); ctx.lineTo(nx + 6, 46); ctx.stroke();
  };
  const beam = (x1, x2, y, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); };
  let x = 68, step = beats === 2 ? 112 : 56;
  cells.forEach(c => {
    if (c.sym === 'q') note(x + 20);
    else if (c.sym === 'r') { ctx.font = '28px serif'; ctx.fillText('𝄽', x + 14, 88); }
    else if (c.sym === 'ee') { note(x + 10); note(x + 40); beam(x + 16, x + 46, 46, 4); }
    else if (c.sym === 'ess') { note(x + 6); note(x + 32); note(x + 50); beam(x + 12, x + 56, 46, 4); beam(x + 38, x + 56, 52, 3); }
    else if (c.sym === 'sse') { note(x + 6); note(x + 24); note(x + 50); beam(x + 12, x + 56, 46, 4); beam(x + 12, x + 30, 52, 3); }
    else if (c.sym === 'sync') { note(x + 15); beam(x + 21, x + 31, 48, 3); note(x + 75); note(x + 145); beam(x + 151, x + 161, 48, 3); }
    x += step;
  });
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(298, 60); ctx.lineTo(298, 100); ctx.stroke();
}

function playRhythmDemo() {
  if (!curRhythm) return;
  clearTimers(); isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm, beats = curRhythm.beats;
  const rfb = document.getElementById('rfb');
  for (let i = 0; i < beats * 2; i++) {
    timers.push(setTimeout(() => {
      clickSound(i % beats === 0);
      rfb.textContent = i < beats ? 'Contagem: ' + (i + 1) + '...' : 'Ouvindo: tempo ' + ((i % beats) + 1);
      rfb.className = 'fb warn';
    }, i * beatMs));
  }
  curRhythm.expected.forEach(pos => timers.push(setTimeout(() => tone(130.8, 0.28), (beats + pos) * beatMs)));
  timers.push(setTimeout(() => { rfb.textContent = 'Sua vez! Clique em "Valendo"'; rfb.className = 'fb'; }, (beats * 2 + 0.3) * beatMs));
}

function startRhythmTest() {
  if (!curRhythm) return;
  clearTimers(); userTaps = []; isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm, beats = curRhythm.beats;
  const rfb = document.getElementById('rfb');
  for (let i = 0; i < beats; i++) {
    timers.push(setTimeout(() => { clickSound(i === 0); rfb.textContent = 'Prepare-se: ' + (i + 1) + '...'; rfb.className = 'fb warn'; }, i * beatMs));
  }
  timers.push(setTimeout(() => {
    isRecording = true; recordStart = performance.now();
    for (let b = 0; b < beats; b++) {
      timers.push(setTimeout(() => { clickSound(b === 0); rfb.textContent = '🔥 BATA AGORA! Tempo ' + (b + 1); }, b * beatMs));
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
    rfb.className = 'fb err'; return;
  }
  let maxErr = 0;
  for (let i = 0; i < expMs.length; i++) maxErr = Math.max(maxErr, Math.abs(userTaps[i] - expMs[i]));
  if (maxErr <= 195) {
    addScore(20 + st * 3);
    rfb.textContent = '✔ Cravado no tempo! (desvio máx: ' + Math.round(maxErr) + 'ms)';
    rfb.className = 'fb ok'; setTimeout(nextRhythm, 1300);
  } else {
    resetStreak();
    rfb.textContent = '✖ Fora do tempo (desvio de ' + Math.round(maxErr) + 'ms). Tente de novo!';
    rfb.className = 'fb err';
  }
}

document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !document.getElementById('secRhythm').classList.contains('hidden')) {
    e.preventDefault(); registerTap();
  }
});
