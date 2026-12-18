function tone(f, dur = 1.4) {
  try {
    const c = getCtx(), sr = c.sampleRate;
    const len = Math.ceil(sr * dur);
    const period = Math.round(sr / f);
    const pluckOffset = Math.max(1, Math.round(period * 0.18));
    const buf = c.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);

    // Impulso inicial simulando o toque perto da boca do violão
    const noise = new Float32Array(period);
    for (let i = 0; i < period; i++) noise[i] = Math.random() * 2 - 1;
    for (let i = 0; i < period; i++) {
      data[i] = noise[i] - (i >= pluckOffset ? noise[i - pluckOffset] * 0.85 : 0);
    }

    // Amortecimento natural da corda (bordões sustentam mais que primas)
    const decay = f < 150 ? 0.9965 : 0.994;
    for (let i = period; i < len; i++) {
      data[i] = decay * 0.5 * (data[i - period] + data[i - period - 1]);
    }

    const src = c.createBufferSource();
    src.buffer = buf;

    // Ressonância do tampo/caixa do violão (~110 Hz) + filtro suave de nylon
    const body = c.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 110;
    body.gain.value = 6;

    const nylon = c.createBiquadFilter();
    nylon.type = 'lowpass';
    nylon.frequency.value = 2200;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.65, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);

    src.connect(body);
    body.connect(nylon);
    nylon.connect(gain);
    gain.connect(c.destination);
    src.start();
  } catch (e) {}
}
