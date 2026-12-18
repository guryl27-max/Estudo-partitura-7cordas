// Mapeamento de cada nota (por step) para {corda (1 a 7), casa (0 a 3)} na afinação C-E-A-D-G-B-E
const FRET_MAP = {
  '-8': {c: 7, f: 0}, '-7': {c: 7, f: 2},
  '-6': {c: 6, f: 0}, '-5': {c: 6, f: 1}, '-4': {c: 6, f: 3},
  '-3': {c: 5, f: 0}, '-2': {c: 5, f: 2}, '-1': {c: 5, f: 3},
  '0':  {c: 4, f: 0}, '1':  {c: 4, f: 2}, '2':  {c: 4, f: 3},
  '3':  {c: 3, f: 0}, '4':  {c: 3, f: 2},
  '5':  {c: 2, f: 0}, '6':  {c: 2, f: 1}, '7':  {c: 2, f: 3},
  '8':  {c: 1, f: 0}, '9':  {c: 1, f: 1}, '10': {c: 1, f: 3}
};

const LABELS = ['1ª E', '2ª B', '3ª G', '4ª D', '5ª A', '6ª E', '7ª C'];

function drawFretboard(activeStep = null) {
  const cv = document.getElementById('cvFret');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  const x0 = 56, xEnd = 300, y0 = 14, sp = 16;
  const fretW = (xEnd - x0) / 4; // Casas 1 a 4

  // Pestana (nut)
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + 6 * sp); ctx.stroke();

  // Trastes (casas 1 a 4)
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  for (let f = 1; f <= 4; f++) {
    const fx = x0 + f * fretW;
    ctx.beginPath(); ctx.moveTo(fx, y0); ctx.lineTo(fx, y0 + 6 * sp); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui';
    ctx.fillText(f + 'ª', fx - fretW / 2 - 6, y0 + 6 * sp + 13);
  }

  // 7 Cordas (1ª em cima, 7ª Dó embaixo)
  for (let c = 1; c <= 7; c++) {
    const y = y0 + (c - 1) * sp;
    ctx.strokeStyle = c === 7 ? '#f59e0b' : (c >= 4 ? '#cbd5e1' : '#94a3b8');
    ctx.lineWidth = 0.8 + c * 0.25;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xEnd, y); ctx.stroke();

    ctx.fillStyle = c === 7 ? '#f59e0b' : '#94a3b8';
    ctx.font = c === 7 ? 'bold 11px system-ui' : '11px system-ui';
    ctx.fillText(LABELS[c - 1], 10, y + 4);
  }

  // Bolinha na nota ativa
  if (activeStep !== null && FRET_MAP[String(activeStep)]) {
    const pos = FRET_MAP[String(activeStep)];
    const py = y0 + (pos.c - 1) * sp;
    const px = pos.f === 0 ? x0 - 9 : x0 + (pos.f - 0.5) * fretW;

    ctx.fillStyle = pos.f === 0 ? '#10b981' : '#f59e0b';
    ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

// Integra automaticamente com as funções existentes de notas.js
const _origAns = ans;
ans = function(k) {
  const prevCur = cur;
  _origAns(k);
  if (locked && prevCur) drawFretboard(prevCur.s);
};

const _origNextNote = nextNote;
nextNote = function() {
  _origNextNote();
  drawFretboard(null);
};

const _origPlayCur = playCur;
playCur = function() {
  _origPlayCur();
  if (cur) drawFretboard(cur.s);
};

drawFretboard(null);
