function setTab(t) {
  document.getElementById('tNotes').classList.toggle('active', t === 'notes');
  document.getElementById('tBaixaria').classList.toggle('active', t === 'baixaria');
  document.getElementById('tRhythm').classList.toggle('active', t === 'rhythm');

  document.getElementById('secNotes').classList.toggle('hidden', t !== 'notes');
  document.getElementById('secBaixaria').classList.toggle('hidden', t !== 'baixaria');
  document.getElementById('secRhythm').classList.toggle('hidden', t !== 'rhythm');

  if (t === 'rhythm' && typeof nextRhythm === 'function') nextRhythm();
  if (t === 'baixaria') nextBaixaria();
}

let phrase = [], bIdx = 0;

function nextBaixaria() {
  const pool = N.filter(x => x.g === 'b');
  let start = Math.floor(Math.random() * (pool.length - 3));
  const dir = Math.random() < 0.65 ? -1 : 1;
  if (dir === -1) start += 3;
  phrase = [];
  for (let i = 0; i < 4; i++) phrase.push(pool[start + i * dir]);
  bIdx = 0;
  drawBaixaria();
  const bfb = document.getElementById('bfb');
  bfb.textContent = 'Toque a 1ª nota destacada em laranja';
  bfb.className = 'fb';
}

function drawBaixaria() {
  const cv = document.getElementById('cvBaix'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 95, sp = 8;
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(20, y0 - i * 16); ctx.lineTo(300, y0 - i * 16); ctx.stroke();
  }
  ctx.fillStyle = '#0f172a'; ctx.font = '82px serif'; ctx.fillText('𝄞', 24, 102);
  phrase.forEach((n, i) => {
    const color = i < bIdx ? '#10b981' : (i === bIdx ? '#f59e0b' : '#0f172a');
    drawNoteOnCtx(ctx, y0, sp, 105 + i * 52, n.s, color);
  });
}

function playBaixaria() {
  phrase.forEach((n, i) => setTimeout(() => tone(n.f, 0.45), i * 340));
}

function ansBaix(k) {
  if (!phrase.length || bIdx >= 4) return;
  const target = phrase[bIdx];
  const bfb = document.getElementById('bfb');
  if (k === target.k) {
    tone(target.f, 0.45);
    bIdx++;
    drawBaixaria();
    if (bIdx === 4) {
      addScore(25 + st * 3);
      bfb.textContent = '✔ Baixaria completa! (' + phrase.map(x => x.n).join(' → ') + ')';
      bfb.className = 'fb ok';
      setTimeout(nextBaixaria, 1300);
    } else {
      bfb.textContent = '✔ Boa! Agora a nota ' + (bIdx + 1) + ' de 4';
      bfb.className = 'fb warn';
    }
  } else {
    resetStreak();
    bfb.textContent = '✖ Ops! Leia a nota destacada em laranja';
    bfb.className = 'fb err';
  }
}
