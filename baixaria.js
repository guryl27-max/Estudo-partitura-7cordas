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

const CROM_PATS = [
  'A2,Gs2,G2,Fs2,F2,E2,D2,C2',   // Descida cromática clássica do Choro até o Dó da 7ª corda
  'E2,F2,Fs2,G2,Gs2,A2,B2,C3',   // Subida cromática de Mi2 até Dó3
  'D3,Cs3,C3,B2,Bb2,A2,G2,C2',   // Condução menor cromática resolvendo no Dó grave
  'G2,Fs2,F2,E2,Eb2,D2,Cs2,C2',  // Aproximação cromática direta na 7ª corda
  'C2,E2,G2,Gs2,A2,G2,F2,E2',    // Arpejo maior com passagem cromática (Sol# -> Lá)
  'A2,B2,C3,Cs3,D3,C3,B2,A2'     // Frase de Lá menor com cromatismo no 4º grau
];

const NAT_PATS = [
  'G2,F2,E2,D2,C2,E2,G2,C3',
  'C3,B2,A2,G2,F2,E2,D2,C2',
  'C2,G2,C2,A2,C2,G2,E2,C2',
  'D3,C3,B2,A2,G2,E2,D2,C2'
];

let phrase = [], bIdx = 0;

function nextBaixaria() {
  const mode = document.getElementById('baixMode').value;
  const list = mode === 'crom' ? CROM_PATS : NAT_PATS;
  const raw = list[Math.floor(Math.random() * list.length)];
  phrase = raw.split(',').map(id => N.find(x => x.id === id));
  bIdx = 0;
  drawBaixaria();
  const bfb = document.getElementById('bfb');
  bfb.textContent = 'Compasso 1: leia a 1ª nota destacada em laranja';
  bfb.className = 'fb';
}

function drawBaixaria() {
  const cv = document.getElementById('cvBaix'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 95, sp = 8;

  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(14, y0 - i * 16); ctx.lineTo(410, y0 - i * 16); ctx.stroke();
  }
  ctx.fillStyle = '#0f172a'; ctx.font = '76px serif'; ctx.fillText('𝄞', 14, 102);

  ctx.beginPath(); ctx.moveTo(238, y0 - 64); ctx.lineTo(238, y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(405, y0 - 64); ctx.lineTo(405, y0); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(410, y0 - 64); ctx.lineTo(410, y0); ctx.stroke();

  const xs = '78,118,158,198,258,298,338,378'.split(',').map(Number);
  const stemTops = [];

  phrase.forEach((n, i) => {
    const x = xs[i], y = y0 - (n.s - 1) * sp;
    const color = i < bIdx ? '#10b981' : (i === bIdx ? '#f59e0b' : '#0f172a');

    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
    if (n.s <= -1) {
      for (let s = -1; s >= n.s; s -= 2) {
        const ly = y0 - (s - 1) * sp;
        ctx.beginPath(); ctx.moveTo(x - 12, ly); ctx.lineTo(x + 12, ly); ctx.stroke();
      }
    }

    ctx.fillStyle = color; ctx.strokeStyle = color;
    if (n.acc) {
      ctx.font = 'bold 18px serif';
      ctx.fillText(n.acc === '#' ? '♯' : '♭', x - 20, y + 6);
    }

    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.26);
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const topY = Math.min(y - 32, y0 - 52);
    stemTops.push({x: x + 6, y, topY});
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 6, topY); ctx.stroke();
  });

  ctx.strokeStyle = '#0f172a';
  '0,4'.split(',').map(Number).forEach(start => {
    const beamY = Math.min(...stemTops.slice(start, start + 4).map(s => s.topY));
    for (let k = start; k < start + 4; k++) {
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(stemTops[k].x, stemTops[k].topY); ctx.lineTo(stemTops[k].x, beamY); ctx.stroke();
    }
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(stemTops[start].x, beamY); ctx.lineTo(stemTops[start + 3].x, beamY); ctx.stroke();
  });
}

function playBaixaria() {
  phrase.forEach((n, i) => setTimeout(() => tone(n.f, 0.42), i * 310));
}

function ansBaix(k) {
  if (!phrase.length || bIdx >= 8) return;
  const target = phrase[bIdx], bfb = document.getElementById('bfb');
  if (k === target.k) {
    tone(target.f, 0.42);
    if (typeof drawFretboard === 'function') drawFretboard(target.id);
    bIdx++; drawBaixaria();
    if (bIdx === 8) {
      addScore(50 + st * 5);
      bfb.textContent = '✔ Frase completa! (' + phrase.map(x => x.n).join(' → ') + ')';
      bfb.className = 'fb ok'; setTimeout(nextBaixaria, 1600);
    } else {
      const comp = bIdx < 4 ? 'Compasso 1' : 'Compasso 2';
      bfb.textContent = '✔ Boa! ' + comp + ' — nota ' + (bIdx + 1) + ' de 8';
      bfb.className = 'fb warn';
    }
  } else {
    resetStreak();
    bfb.textContent = '✖ Ops! Leia a nota destacada em laranja';
    bfb.className = 'fb err';
  }
}
