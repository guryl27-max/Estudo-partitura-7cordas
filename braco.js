const FRET_MAP = {
  C2:{c:7,f:0}, Cs2:{c:7,f:1}, D2:{c:7,f:2}, Eb2:{c:7,f:3},
  E2:{c:6,f:0}, F2:{c:6,f:1},  Fs2:{c:6,f:2}, G2:{c:6,f:3}, Gs2:{c:6,f:4},
  A2:{c:5,f:0}, Bb2:{c:5,f:1}, B2:{c:5,f:2},  C3:{c:5,f:3}, Cs3:{c:5,f:4},
  D3:{c:4,f:0}, Eb3:{c:4,f:1}, E3:{c:4,f:2},  F3:{c:4,f:3}, Fs3:{c:4,f:4},
  G3:{c:3,f:0}, Gs3:{c:3,f:1}, A3:{c:3,f:2},  Bb3:{c:3,f:3},
  B3:{c:2,f:0}, C4:{c:2,f:1},  D4:{c:2,f:3},  E4:{c:1,f:0}
};
const LABELS = ['1ª E', '2ª B', '3ª G', '4ª D', '5ª A', '6ª E', '7ª C'];

function drawFretboard(activeId) {
  const cv = document.getElementById('cvFret');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const x0 = 56, xEnd = 300, y0 = 14, sp = 16, fretW = (xEnd - x0) / 4;

  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + 6 * sp); ctx.stroke();

  ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
  for (let f = 1; f <= 4; f++) {
    const fx = x0 + f * fretW;
    ctx.beginPath(); ctx.moveTo(fx, y0); ctx.lineTo(fx, y0 + 6 * sp); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui';
    ctx.fillText(f + 'ª', fx - fretW / 2 - 6, y0 + 6 * sp + 13);
  }

  for (let c = 1; c <= 7; c++) {
    const y = y0 + (c - 1) * sp;
    ctx.strokeStyle = c === 7 ? '#f59e0b' : (c >= 4 ? '#cbd5e1' : '#94a3b8');
    ctx.lineWidth = 0.8 + c * 0.25;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xEnd, y); ctx.stroke();
    ctx.fillStyle = c === 7 ? '#f59e0b' : '#94a3b8';
    ctx.font = c === 7 ? 'bold 11px system-ui' : '11px system-ui';
    ctx.fillText(LABELS[c - 1], 10, y + 4);
  }

  if (activeId && FRET_MAP[activeId]) {
    const pos = FRET_MAP[activeId];
    const py = y0 + (pos.c - 1) * sp;
    const px = pos.f === 0 ? x0 - 9 : x0 + (pos.f - 0.5) * fretW;
    ctx.fillStyle = pos.f === 0 ? '#10b981' : '#f59e0b';
    ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

const _origAns = ans;
ans = function(k) { const prev = cur; _origAns(k); if (locked && prev) drawFretboard(prev.id); };
const _origNext = nextNote;
nextNote = function() { _origNext(); drawFretboard(null); };
const _origPlay = playCur;
playCur = function() { _origPlay(); if (cur) drawFretboard(cur.id); };

drawFretboard(null);
