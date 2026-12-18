let sc = parseInt(localStorage.getItem('7c_sc') || '0', 10);
let st = 0;
let rec = parseInt(localStorage.getItem('7c_rec') || '0', 10);
let actx = null, cur = null, locked = false, realGuitar = null, loadingGuitar = false;

document.getElementById('sc').textContent = sc;
document.getElementById('rec').textContent = rec;

function getCtx() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

function addScore(p) {
  sc += p; st++;
  if (st > rec) { rec = st; localStorage.setItem('7c_rec', rec); }
  localStorage.setItem('7c_sc', sc);
  document.getElementById('sc').textContent = sc;
  document.getElementById('st').textContent = st;
  document.getElementById('rec').textContent = rec;
}

function resetStreak() { st = 0; document.getElementById('st').textContent = 0; }

// Lista cromática completa (id único 'id' para mapear o braço)
const N = [
  {id:'C2', k:'C',  n:'Dó',  s:-8, acc:'',  f:65.41, p:'7ª solta (Dó)', g:'b'},
  {id:'Cs2',k:'C#', n:'Dó#', s:-8, acc:'#', f:69.30, p:'7ª casa 1', g:'b'},
  {id:'D2', k:'D',  n:'Ré',  s:-7, acc:'',  f:73.42, p:'7ª casa 2', g:'b'},
  {id:'Eb2',k:'D#', n:'Mib', s:-6, acc:'b', f:77.78, p:'7ª casa 3', g:'b'},
  {id:'E2', k:'E',  n:'Mi',  s:-6, acc:'',  f:82.41, p:'6ª solta', g:'b'},
  {id:'F2', k:'F',  n:'Fá',  s:-5, acc:'',  f:87.31, p:'6ª casa 1', g:'b'},
  {id:'Fs2',k:'F#', n:'Fá#', s:-5, acc:'#', f:92.50, p:'6ª casa 2', g:'b'},
  {id:'G2', k:'G',  n:'Sol', s:-4, acc:'',  f:98.00, p:'6ª casa 3', g:'b'},
  {id:'Gs2',k:'G#', n:'Sol#',s:-4, acc:'#', f:103.8, p:'6ª casa 4', g:'b'},
  {id:'A2', k:'A',  n:'Lá',  s:-3, acc:'',  f:110.0, p:'5ª solta', g:'b'},
  {id:'Bb2',k:'A#', n:'Sib', s:-2, acc:'b', f:116.5, p:'5ª casa 1', g:'b'},
  {id:'B2', k:'B',  n:'Si',  s:-2, acc:'',  f:123.5, p:'5ª casa 2', g:'b'},
  {id:'C3', k:'C',  n:'Dó',  s:-1, acc:'',  f:130.8, p:'5ª casa 3', g:'b'},
  {id:'Cs3',k:'C#', n:'Dó#', s:-1, acc:'#', f:138.6, p:'5ª casa 4', g:'b'},
  {id:'D3', k:'D',  n:'Ré',  s:0,  acc:'',  f:146.8, p:'4ª solta', g:'b'},
  {id:'Eb3',k:'D#', n:'Mib', s:1,  acc:'b', f:155.6, p:'4ª casa 1', g:'b'},
  {id:'E3', k:'E',  n:'Mi',  s:1,  acc:'',  f:164.8, p:'4ª casa 2', g:'b'},
  {id:'F3', k:'F',  n:'Fá',  s:2,  acc:'',  f:174.6, p:'4ª casa 3', g:'t'},
  {id:'Fs3',k:'F#', n:'Fá#', s:2,  acc:'#', f:185.0, p:'4ª casa 4', g:'t'},
  {id:'G3', k:'G',  n:'Sol', s:3,  acc:'',  f:196.0, p:'3ª solta', g:'t'},
  {id:'Gs3',k:'G#', n:'Sol#',s:3,  acc:'#', f:207.7, p:'3ª casa 1', g:'t'},
  {id:'A3', k:'A',  n:'Lá',  s:4,  acc:'',  f:220.0, p:'3ª casa 2', g:'t'},
  {id:'Bb3',k:'A#', n:'Sib', s:5,  acc:'b', f:233.1, p:'3ª casa 3', g:'t'},
  {id:'B3', k:'B',  n:'Si',  s:5,  acc:'',  f:246.9, p:'2ª solta', g:'t'},
  {id:'C4', k:'C',  n:'Dó',  s:6,  acc:'',  f:261.6, p:'2ª casa 1', g:'t'},
  {id:'D4', k:'D',  n:'Ré',  s:7,  acc:'',  f:293.7, p:'2ª casa 3', g:'t'},
  {id:'E4', k:'E',  n:'Mi',  s:8,  acc:'',  f:329.6, p:'1ª solta', g:'t'}
];

function tone(f, dur = 1.2) {
  try {
    const c = getCtx();
    if (!realGuitar && !loadingGuitar && typeof Soundfont !== 'undefined') {
      loadingGuitar = true;
      Soundfont.instrument(c, 'acoustic_guitar_nylon').then(inst => { realGuitar = inst; });
    }
    if (realGuitar) {
      const midi = Math.round(69 + 12 * Math.log2(f / 440));
      realGuitar.play(midi, c.currentTime, { duration: dur, gain: 2.2 });
      return;
    }
    const t = c.currentTime, o = c.createOscillator(), flt = c.createBiquadFilter(), g = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; flt.type = 'lowpass'; flt.frequency.value = 600;
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(flt); flt.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) {}
}

function playCur() { if (cur) tone(cur.f); }

function drawKeySig(ctx, y0, sp, sig) {
  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px serif';
  if (sig === 'Em') ctx.fillText('♯', 78, y0 - (9 - 1) * sp + 7); // Fá# na 5ª linha
  if (sig === 'Dm' || sig === 'Gm') ctx.fillText('♭', 78, y0 - (5 - 1) * sp + 6); // Sib na 3ª linha
  if (sig === 'Gm') ctx.fillText('♭', 90, y0 - (8 - 1) * sp + 6); // Mib no 4º espaço
}

function drawStaff(n, sig) {
  const cv = document.getElementById('cvStaff'), ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  const y0 = 95, sp = 8, x = 195, y = y0 - (n.s - 1) * sp;
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(22, y0 - i * 16); ctx.lineTo(298, y0 - i * 16); ctx.stroke(); }
  ctx.fillStyle = '#0f172a'; ctx.font = '80px serif'; ctx.fillText('𝄞', 24, 102);
  drawKeySig(ctx, y0, sp, sig);

  if (n.s <= -1) {
    for (let s = -1; s >= n.s; s -= 2) {
      const ly = y0 - (s - 1) * sp;
      ctx.beginPath(); ctx.moveTo(x - 16, ly); ctx.lineTo(x + 16, ly); ctx.stroke();
    }
  }
  if (n.showAcc) {
    ctx.font = 'bold 24px serif';
    ctx.fillText(n.showAcc === '#' ? '♯' : '♭', x - 28, y + 7);
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.26);
  ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.lineWidth = 2; ctx.beginPath();
  if (n.s < 5) { ctx.moveTo(x + 7.5, y); ctx.lineTo(x + 7.5, y - 34); }
  else { ctx.moveTo(x - 7.5, y); ctx.lineTo(x - 7.5, y + 34); }
  ctx.stroke();
}

function nextNote() {
  locked = false;
  const fb = document.getElementById('fb');
  fb.textContent = 'Identifique a nota (atenção à armadura!)'; fb.className = 'fb';
  const m = document.getElementById('rng').value;
  const sig = document.getElementById('keySig').value;
  let basePool = m === 'b' ? N.filter(x => x.g === 'b') : N;

  let pool = basePool.filter(x => {
    if (sig === 'CROM') return true;
    if (sig === 'Am') return x.acc === '';
    if (sig === 'Em') return x.acc === '' ? x.k !== 'F' : x.k === 'F#';
    if (sig === 'Dm') return x.acc === '' ? x.k !== 'B' : x.k === 'A#';
    if (sig === 'Gm') return x.acc === '' ? (x.k !== 'B' && x.k !== 'E') : (x.k === 'A#' || x.k === 'D#');
    return true;
  });

  let c; do { c = pool[Math.floor(Math.random() * pool.length)]; } while (cur && c.id === cur.id && pool.length > 1);
  // Só desenha acidente na frente da nota se estiver no modo Cromático (nas tonalidades, a armadura já altera!)
  cur = Object.assign({}, c, { showAcc: sig === 'CROM' ? c.acc : '' });
  drawStaff(cur, sig);
}

function ans(k) {
  if (locked) return;
  const fb = document.getElementById('fb');
  if (k === cur.k) {
    locked = true; addScore(12 + st * 2); tone(cur.f);
    fb.textContent = '✔ ' + cur.n + ' — ' + cur.p; fb.className = 'fb ok';
    setTimeout(nextNote, 850);
  } else {
    resetStreak(); fb.textContent = '✖ Tente novamente (observe o # ou b)'; fb.className = 'fb err';
  }
}

nextNote();
