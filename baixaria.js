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

// Frases reais de 7 cordas em 2 compassos (2/4) com mistura de figuras rítmicas:
// Cada item tem: id (nota), d (duração em tempos: 1=semínima, 0.5=colcheia, 0.25=semicolcheia), b (grupo de bandeirola: 0=solta, >0=ligada)
const DYNAMIC_BAIXARIAS = [
  {
    name: 'Síncope de Choro + Corrida em Semicolcheias até 7ª Dó',
    notes: 'C2:0.5:0,G2:1:0,E2:0.5:0,G2:0.25:1,F2:0.25:1,E2:0.25:1,D2:0.25:1,C2:1:0'
  },
  {
    name: 'Cadência II-V-I Sincopada (Dm7 -> G7 -> C)',
    notes: 'D2:0.5:0,A2:1:0,Ab2:0.5:0,G2:0.5:2,B2:0.5:2,D3:0.5:3,C3:0.5:3'
  },
  {
    name: 'Bordão Pedal + Aproximação Cromática Rápida',
    notes: 'C2:1:0,E2:0.5:1,G2:0.5:1,A2:0.25:2,Gs2:0.25:2,G2:0.25:2,Fs2:0.25:2,G2:1:0'
  },
  {
    name: 'Chamada de Samba com Síncope nos Dois Compassos',
    notes: 'G2:0.5:0,D3:1:0,B2:0.5:0,C3:0.5:0,G2:1:0,C2:0.5:0'
  },
  {
    name: 'Escala Descendente com Semínima de Apoio + Floreio',
    notes: 'C3:1:0,B2:0.5:1,A2:0.5:1,G2:0.25:2,Fs2:0.25:2,F2:0.25:2,E2:0.25:2,C2:1:0'
  },
  {
    name: 'Arpejo de E7 + Resolução Sincopada em Lá Menor',
    notes: 'E2:0.5:1,Gs2:0.5:1,B2:0.5:2,D3:0.5:2,C3:0.5:0,A2:1:0,E2:0.5:0'
  },
  {
    name: 'Subida Cromática na 7ª/6ª Corda + Resposta Aguda',
    notes: 'C2:0.25:1,Cs2:0.25:1,D2:0.25:1,Eb2:0.25:1,E2:1:0,G2:0.5:0,C3:1:0,G2:0.5:0'
  }
];

let phrase = [], bIdx = 0, curTitle = '';

function nextBaixaria() {
  const item = DYNAMIC_BAIXARIAS[Math.floor(Math.random() * DYNAMIC_BAIXARIAS.length)];
  curTitle = item.name;
  phrase = item.notes.split(',').map(token => {
    const parts = token.split(':');
    const noteObj = N.find(x => x.id === parts[0]) || N[0];
    return Object.assign({}, noteObj, {
      dur: parseFloat(parts[1]),
      beamGrp: parseInt(parts[2], 10)
    });
  });
  bIdx = 0;
  drawBaixaria();
  const bfb = document.getElementById('bfb');
  bfb.textContent = curTitle + ' (nota 1 de ' + phrase.length + ')';
  bfb.className = 'fb';
}

function drawBaixaria() {
  const cv = document.getElementById('cvBaix'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 96, sp = 8;

  // Pentagrama + Clave de Sol + Fórmula 2/4
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(14, y0 - i * 16); ctx.lineTo(410, y0 - i * 16); ctx.stroke();
  }
  ctx.fillStyle = '#0f172a'; ctx.font = '74px serif'; ctx.fillText('𝄞', 12, 102);
  ctx.font = 'bold 19px system-ui';
  ctx.fillText('2', 56, y0 - 34);
  ctx.fillText('4', 56, y0 - 12);

  // Calcula posição X proporcional ao tempo musical (4 tempos totais em 2 compassos de 2/4)
  let accBeats = 0;
  let barLineX = 238;
  const pts = [];

  phrase.forEach((n, i) => {
    if (accBeats === 2) barLineX = 76 + accBeats * 80 - 10;
    const x = 80 + accBeats * 80 + (accBeats >= 2 ? 12 : 0);
    const y = y0 - (n.s - 1) * sp;
    const topY = Math.min(y - 32, y0 - 52);
    pts.push({x, y, topY, n, i});
    accBeats += n.dur;
  });

  // Barra divisória entre Compasso 1 e 2 + Barra final dupla
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(barLineX, y0 - 64); ctx.lineTo(barLineX, y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(405, y0 - 64); ctx.lineTo(405, y0); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(410, y0 - 64); ctx.lineTo(410, y0); ctx.stroke();

  // Desenha cabeças, linhas suplementares, acidentes e hastes
  pts.forEach(pt => {
    const {x, y, topY, n, i} = pt;
    const color = i < bIdx ? '#10b981' : (i === bIdx ? '#f59e0b' : '#0f172a');

    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
    if (n.s <= -1) {
      for (let s = -1; s >= n.s; s -= 2) {
        const ly = y0 - (s - 1) * sp;
        ctx.beginPath(); ctx.moveTo(x - 11, ly); ctx.lineTo(x + 11, ly); ctx.stroke();
      }
    }

    ctx.fillStyle = color; ctx.strokeStyle = color;
    if (n.acc) {
      ctx.font = 'bold 17px serif';
      ctx.fillText(n.acc === '#' ? '♯' : '♭', x - 18, y + 6);
    }

    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.26);
    ctx.beginPath(); ctx.ellipse(0, 0, 6.8, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 6, topY); ctx.stroke();

    // Banderola solta para colcheia isolada (ex: na síncope ♪ ♩ ♪)
    if (n.beamGrp === 0 && n.dur === 0.5) {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 6, topY); ctx.lineTo(x + 14, topY + 7); ctx.stroke();
    }
  });

  // Desenha bandeirolas agrupadas (colcheias e semicolcheias)
  const groups = {};
  pts.forEach(pt => {
    if (pt.n.beamGrp > 0) {
      if (!groups[pt.n.beamGrp]) groups[pt.n.beamGrp] = [];
      groups[pt.n.beamGrp].push(pt);
    }
  });

  ctx.strokeStyle = '#0f172a';
  Object.values(groups).forEach(grp => {
    if (grp.length < 2) return;
    const beamY = Math.min(...grp.map(g => g.topY));
    grp.forEach(g => {
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(g.x + 6, g.topY); ctx.lineTo(g.x + 6, beamY); ctx.stroke();
    });
    // 1ª barra (colcheia)
    ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(grp[0].x + 6, beamY); ctx.lineTo(grp[grp.length - 1].x + 6, beamY); ctx.stroke();
    // 2ª barra (semicolcheia, se duração = 0.25)
    if (grp[0].n.dur === 0.25) {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(grp[0].x + 6, beamY + 6); ctx.lineTo(grp[grp.length - 1].x + 6, beamY + 6); ctx.stroke();
    }
  });
}

function playBaixaria() {
  const beatMs = 680; // ~88 BPM (andamento gostoso de Choro)
  let delay = 0;
  phrase.forEach(n => {
    const durSec = (n.dur * beatMs) / 1000;
    setTimeout(() => tone(n.f, Math.max(0.22, durSec * 0.95)), delay);
    delay += n.dur * beatMs;
  });
}

function ansBaix(k) {
  if (!phrase.length || bIdx >= phrase.length) return;
  const target = phrase[bIdx], bfb = document.getElementById('bfb');
  if (k === target.k) {
    tone(target.f, 0.45);
    if (typeof drawFretboard === 'function') drawFretboard(target.id);
    bIdx++; drawBaixaria();
    if (bIdx === phrase.length) {
      addScore(60 + st * 5);
      bfb.textContent = '✔ Frase completa! (' + phrase.map(x => x.n).join(' → ') + ')';
      bfb.className = 'fb ok'; setTimeout(nextBaixaria, 1700);
    } else {
      bfb.textContent = '✔ Boa! Nota ' + (bIdx + 1) + ' de ' + phrase.length + ' (' + curTitle + ')';
      bfb.className = 'fb warn';
    }
  } else {
    resetStreak();
    bfb.textContent = '✖ Ops! Leia a nota destacada em laranja';
    bfb.className = 'fb err';
  }
}
