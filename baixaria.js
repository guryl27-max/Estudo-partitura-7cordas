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

// Repertório de frases idiomáticas de 7 cordas (Arpejo + Escala + Aproximação Cromática)
// IDs: C2(7ª solta), Cs2, D2, Eb2, E2(6ª solta), F2, Fs2, G2, Gs2, A2(5ª solta), Bb2, B2, C3, Cs3, D3(4ª solta), Eb3, E3
const STYLE_CADENCE = [
  'D2,F2,A2,Ab2,G2,B2,D3,C3',     // Dm7 (arpejo) -> aprox. cromática -> G7 (arpejo) -> resolve em C
  'G2,B2,D3,Cs3,C3,G2,E2,C2',     // Arpejo de G7 -> aproximação cromática -> arpejo descendente até 7ª solta
  'C2,E2,G2,Bb2,A2,Gs2,G2,F2',    // C7 (arpejo com 7ª menor) -> descida cromática até a 4ª (Fá)
  'A2,C3,E3,Eb3,D3,C3,B2,E2',     // Am7 (arpejo) -> aprox. -> Bm7b5/E7 -> resolve em Mi2
  'F2,A2,C3,B2,Bb2,A2,G2,C2',     // F maior (arpejo) -> cromatismo -> resolve no bordão Dó2
  'D3,B2,G2,Fs2,F2,D2,B1,C2'.replace('B1','Eb2') // Arpejo descendente de G7 + aproximação cromática ao Dó2
];

const STYLE_DINO = [
  'C2,G2,A2,Bb2,B2,C3,G2,E2',     // Bordão Dó2 + subida cromática (Lá-Sib-Si-Dó) + arpejo descendente
  'E2,Gs2,B2,D3,C3,B2,A2,G2',     // Arpejo de E7 (dominante) + escala descendente de Lá menor
  'A2,E2,C3,B2,A2,Gs2,G2,Fs2',    // Salto de oitava/quinta + descida cromática típica do Dino 7 Cordas
  'C2,E2,G2,A2,G2,Fs2,F2,E2',     // Bordão Dó2 + arpejo com 6ª + cromatismo para a 3ª (Mi2)
  'G2,D2,B2,A2,G2,F2,E2,D2',      // Baixo alternado em Sol + escala descendente preparando Dó
  'C2,D2,Eb2,E2,G2,E2,D2,C2'      // Bordão Dó2 + aproximação cromática de terça (Mib->Mi) + volta
];

const STYLE_BORDADURA = [
  'G2,Fs2,G2,E2,C2,D2,Eb2,E2',    // Bordadura inferior (Sol-Fá#-Sol) + arpejo + aprox. cromática
  'A2,Bb2,A2,G2,F2,E2,Ds2,E2'.replace('Ds2','Eb2'), // Bordadura superior (Lá-Sib-Lá) + escala + aprox. em Mi2
  'C3,B2,C3,A2,G2,Fs2,G2,C2',     // Bordadura em Dó3 + salto + bordadura em Sol2 + queda na 7ª corda
  'E2,F2,Fs2,G2,E2,C2,B2,C2',     // Aproximação dupla para Sol2 + arpejo + sensível (Si2->Dó2)
  'D3,Cs3,D3,B2,G2,F2,E2,C2',     // Bordadura em Ré3 + arpejo de G7 + escala até Dó2
  'G2,Gs2,A2,F2,D2,B2,D3,C3'      // Aproximação cromática para Lá2 + arpejo diminuto/dominante -> Dó3
];

// Atualiza as opções do seletor na aba Baixarias automaticamente
function initBaixSelect() {
  const sel = document.getElementById('baixMode');
  if (!sel || sel.dataset.ready) return;
  sel.dataset.ready = '1';
  sel.innerHTML =
    '<option value="all">Mistura Geral (Arpejo + Escala + Aprox.)</option>' +
    '<option value="cad">Cadências II-V-I (Arpejos + Resolução)</option>' +
    '<option value="dino">Estilo Dino / Rabello (Bordão + Escala)</option>' +
    '<option value="bord">Bordaduras & Aproximações Cromáticas</option>';
}

let phrase = [], bIdx = 0;

function nextBaixaria() {
  initBaixSelect();
  const mode = document.getElementById('baixMode').value;
  let pool = [];
  if (mode === 'cad') pool = STYLE_CADENCE;
  else if (mode === 'dino') pool = STYLE_DINO;
  else if (mode === 'bord') pool = STYLE_BORDADURA;
  else pool = [...STYLE_CADENCE, ...STYLE_DINO, ...STYLE_BORDADURA];

  const raw = pool[Math.floor(Math.random() * pool.length)];
  phrase = raw.split(',').map(id => N.find(x => x.id === id) || N[0]);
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
