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

// Padrões melódicos típicos de 7 cordas (índices dos bordões: 0=Dó2, 1=Ré2, 2=Mi2, 3=Fá2, 4=Sol2, 5=Lá2, 6=Si2, 7=Dó3, 8=Ré3)
const PATTERNS = [, // Descida clássica ao 7º bordão + arpejo de Dó, // Escala descendente completa até a 7ª solta, // Bordão pedal em Dó + resposta no 5º grau (Sol), // Arpejo descendente + bordadura no grave, // Subida para Dó3 + queda para Dó2, // Condução sobre o 5º grau (Sol7), // Frase de samba-choro ida e volta
  [8, 7, 6, 5, 4, 2, 1, 0]  // Chamada aguda nos bordões resolvendo no Dó
];

let phrase = [], bIdx = 0;

function nextBaixaria() {
  const pool = N.filter(x => x.g === 'b');
  const pat = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
  phrase = pat.map(idx => pool[idx]);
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

  // Pentagrama e Clave de Sol
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(16, y0 - i * 16); ctx.lineTo(408, y0 - i * 16); ctx.stroke();
  }
  ctx.fillStyle = '#0f172a'; ctx.font = '80px serif'; ctx.fillText('𝄞', 18, 102);

  // Barra divisória entre Compasso 1 e Compasso 2 + Barra final dupla
  ctx.beginPath(); ctx.moveTo(234, y0 - 64); ctx.lineTo(234, y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(403, y0 - 64); ctx.lineTo(403, y0); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(408, y0 - 64); ctx.lineTo(408, y0); ctx.stroke();

  const xs =;
  const stemTops = [];

  phrase.forEach((n, i) => {
    const x = xs[i], y = y0 - (n.s - 1) * sp;
    const color = i < bIdx ? '#10b981' : (i === bIdx ? '#f59e0b' : '#0f172a');

    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
    if (n.s <= -1) {
      for (let s = -1; s >= n.s; s -= 2) {
        const ly = y0 - (s - 1) * sp;
        ctx.beginPath(); ctx.moveTo(x - 13, ly); ctx.lineTo(x + 13, ly); ctx.stroke();
      }
    }

    ctx.fillStyle = color; ctx.strokeStyle = color;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.26);
    ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const topY = Math.min(y - 32, y0 - 52);
    stemTops.push({x: x + 6.5, y, topY});
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 6.5, y); ctx.lineTo(x + 6.5, topY); ctx.stroke();
  });

  // Bandeirolas ligando grupos de 4 colcheias por compasso
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
  [0, 4].forEach(start => {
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
    if (typeof drawFretboard === 'function') drawFretboard(target.s);
    bIdx++; drawBaixaria();
    if (bIdx === 8) {
      addScore(40 + st * 4);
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
