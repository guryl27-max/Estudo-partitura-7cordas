// Células de 1 tempo e células sincopadas de 2 tempos
const CELLS_1 = [
  {len:1, hits:[0], sym:'q'},
  {len:1, hits:[0, 0.5], sym:'ee'},
  {len:1, hits:[], sym:'r'},
  {len:1, hits:[0, 0.5, 0.75], sym:'ess'},
  {len:1, hits:[0, 0.25, 0.5], sym:'sse'}
];
const CELLS_2 = [
  {len:2, hits:[0, 0.5, 1.5], sym:'sync'}, // Síncope brasileira (♪ ♩ ♪)
  {len:2, hits:[0, 1.5], sym:'dqe'}        // Semínima pontuada + colcheia (♩. ♪)
];

let curRhythm = null, isRecording = false, recordStart = 0, userTaps = [], timers = [];

function clearTimers() { timers.forEach(clearTimeout); timers = []; }

function clickSound(acc = false) {
  const c = getCtx(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.frequency.value = acc ? 1150 : 760;
  g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.07);
}

function buildBar(beats) {
  let cells = [], rem = beats;
  while (rem > 0) {
    if (rem >= 2 && Math.random() < 0.45) {
      const c = CELLS_2[Math.floor(Math.random() * CELLS_2.length)];
      cells.push(c); rem -= 2;
    } else {
      const c = CELLS_1[Math.floor(Math.random() * CELLS_1.length)];
      cells.push(c); rem -= 1;
    }
  }
  return cells;
}

function nextRhythm() {
  clearTimers(); isRecording = false;
  const beats = parseInt(document.getElementById('meter').value, 10);
  const bar1 = buildBar(beats), bar2 = buildBar(beats);
  let expected = [], offset = 0;
  [...bar1, ...bar2].forEach(c => {
    c.hits.forEach(h => expected.push(offset + h));
    offset += c.len;
  });
  if (expected.length < 2) return nextRhythm();
  curRhythm = {beats, totalBeats: beats * 2, bar1, bar2, expected};
  drawRhythm(beats, bar1, bar2);
  const rfb = document.getElementById('rfb');
  rfb.textContent = '2 Compassos: ouça o padrão ou clique em "Valendo"';
  rfb.className = 'fb';
}

function drawRhythm(beats, bar1, bar2) {
  const cv = document.getElementById('cvRhythm'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(16, 80); ctx.lineTo(408, 80); ctx.stroke();

  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px system-ui';
  ctx.fillText(String(beats), 22, 74); ctx.fillText('4', 22, 98);

  const note = (nx, dot = false) => {
    ctx.save(); ctx.translate(nx, 80); ctx.rotate(-0.26);
    ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(nx + 5.5, 80); ctx.lineTo(nx + 5.5, 46); ctx.stroke();
    if (dot) { ctx.beginPath(); ctx.arc(nx + 13, 76, 2.3, 0, Math.PI * 2); ctx.fill(); }
  };
  const beam = (x1, x2, y, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); };

  const renderBar = (cells, startX, barW) => {
    let x = startX, unit = barW / beats;
    cells.forEach(c => {
      const w = unit * c.len;
      if (c.sym === 'q') note(x + w * 0.35);
      else if (c.sym === 'r') { ctx.font = '26px serif'; ctx.fillText('𝄽', x + w * 0.3, 88); }
      else if (c.sym === 'ee') { note(x + w * 0.2); note(x + w * 0.65); beam(x + w * 0.2 + 5.5, x + w * 0.65 + 5.5, 46, 3.5); }
      else if (c.sym === 'ess') {
        note(x + w * 0.12); note(x + w * 0.5); note(x + w * 0.78);
        beam(x + w * 0.12 + 5.5, x + w * 0.78 + 5.5, 46, 3.5); beam(x + w * 0.5 + 5.5, x + w * 0.78 + 5.5, 52, 2.8);
      } else if (c.sym === 'sse') {
        note(x + w * 0.12); note(x + w * 0.4); note(x + w * 0.78);
        beam(x + w * 0.12 + 5.5, x + w * 0.78 + 5.5, 46, 3.5); beam(x + w * 0.12 + 5.5, x + w * 0.4 + 5.5, 52, 2.8);
      } else if (c.sym === 'sync') {
        note(x + w * 0.12); beam(x + w * 0.12 + 5.5, x + w * 0.12 + 14, 48, 3);
        note(x + w * 0.45);
        note(x + w * 0.8); beam(x + w * 0.8 + 5.5, x + w * 0.8 + 14, 48, 3);
      } else if (c.sym === 'dqe') {
        note(x + w * 0.18, true);
        note(x + w * 0.78); beam(x + w * 0.78 + 5.5, x + w * 0.78 + 14, 48, 3);
      }
      x += w;
    });
  };

  renderBar(bar1, 56, 166);
  // Barra divisória entre Compasso 1 e Compasso 2
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(230, 58); ctx.lineTo(230, 102); ctx.stroke();

  renderBar(bar2, 240, 162);
  // Barra final dupla
  ctx.beginPath(); ctx.moveTo(403, 58); ctx.lineTo(403, 102); ctx.stroke();
  ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(408, 58); ctx.lineTo(408, 102); ctx.stroke();
}

function playRhythmDemo() {
  if (!curRhythm) return;
  clearTimers(); isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm;
  const {beats, totalBeats, expected} = curRhythm, rfb = document.getElementById('rfb');
  for (let i = 0; i < beats + totalBeats; i++) {
    timers.push(setTimeout(() => {
      clickSound(i % beats === 0);
      if (i < beats) rfb.textContent = 'Contagem: ' + (i + 1) + '...';
      else {
        const curBeat = i - beats;
        const barNum = curBeat < beats ? 'Compasso 1' : 'Compasso 2';
        rfb.textContent = 'Ouvindo ' + barNum + ' — tempo ' + ((curBeat % beats) + 1);
      }
      rfb.className = 'fb warn';
    }, i * beatMs));
  }
  expected.forEach(pos => timers.push(setTimeout(() => tone(130.8, 0.28), (beats + pos) * beatMs)));
  timers.push(setTimeout(() => { rfb.textContent = 'Sua vez! Clique em "Valendo"'; rfb.className = 'fb'; }, (beats + totalBeats + 0.3) * beatMs));
}

function startRhythmTest() {
  if (!curRhythm) return;
  clearTimers(); userTaps = []; isRecording = false;
  const bpm = parseInt(document.getElementById('bpm').value, 10), beatMs = 60000 / bpm;
  const {beats, totalBeats} = curRhythm, rfb = document.getElementById('rfb');
  for (let i = 0; i < beats; i++) {
    timers.push(setTimeout(() => { clickSound(i === 0); rfb.textContent = 'Prepare-se: ' + (i + 1) + '...'; rfb.className = 'fb warn'; }, i * beatMs));
  }
  timers.push(setTimeout(() => {
    isRecording = true; recordStart = performance.now();
    for (let b = 0; b < totalBeats; b++) {
      timers.push(setTimeout(() => {
        clickSound(b % beats === 0);
        const barNum = b < beats ? 'Compasso 1' : 'Compasso 2';
        rfb.textContent = '🔥 ' + barNum + ' — Tempo ' + ((b % beats) + 1);
      }, b * beatMs));
    }
    timers.push(setTimeout(evaluateRhythm, (totalBeats + 0.35) * beatMs));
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
    rfb.textContent = '✖ Você bateu ' + userTaps.length + ' notas, mas os 2 compassos têm ' + expMs.length + '. Tente de novo!';
    rfb.className = 'fb err'; return;
  }
  let maxErr = 0;
  for (let i = 0; i < expMs.length; i++) maxErr = Math.max(maxErr, Math.abs(userTaps[i] - expMs[i]));
  if (maxErr <= 210) {
    addScore(35 + st * 4);
    rfb.textContent = '✔ Cravou os 2 compassos! (desvio máx: ' + Math.round(maxErr) + 'ms)';
    rfb.className = 'fb ok'; setTimeout(nextRhythm, 1400);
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
