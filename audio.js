export function sound() {
  let siren,
    volume,
    ctx,
    master,
    engine,
    hiss,
    filter,
    rpm,
    muted = false,
    last = "",
    impact = 0,
    bell = 0;
  function tone(freq, duration = 0.24, type = "sine", level = 0.12) {
    let voice = ctx.createOscillator(),
      vol = ctx.createGain();
    voice.type = type;
    voice.frequency.value = freq;
    vol.gain.value = level;
    vol.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    voice.connect(vol).connect(master);
    voice.start();
    voice.stop(ctx.currentTime + duration);
  }
  return {
    audio() {
      if (ctx) {
        if (ctx.state === "suspended") ctx.resume();
        return;
      }
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.46;
      master.connect(ctx.destination);
      siren = ctx.createOscillator();
      volume = ctx.createGain();
      volume.gain.value = 0;
      siren.connect(volume).connect(master);
      siren.start();
      engine = ctx.createGain();
      filter = ctx.createBiquadFilter();
      filter.frequency.value = 380;
      engine.connect(filter).connect(master);
      rpm = [1, 1.013, 2, 3].map((v, i) => {
        let osc = ctx.createOscillator();
        osc.type = i < 2 ? "sawtooth" : "triangle";
        osc.connect(engine);
        osc.start();
        return osc;
      });
      let noise = ctx.createBufferSource(),
        buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buf;
      noise.loop = true;
      hiss = ctx.createGain();
      let cut = ctx.createBiquadFilter();
      cut.type = "bandpass";
      cut.frequency.value = 1300;
      noise.connect(cut).connect(hiss).connect(master);
      noise.start();
    },
    mute() {
      muted = !muted;
      return muted;
    },
    update(s) {
      if (!ctx) return;
      let speed = Math.abs(s.car.v),
        t = ctx.currentTime;
      siren.frequency.setTargetAtTime(670 + Math.sin(t * 6) * 205, t, 0.025);
      volume.gain.setTargetAtTime(s.patrol ? 0.06 : 0, t, 0.09);
      master.gain.setTargetAtTime(muted || s.paused ? 0 : 0.43, t, 0.035);
      engine.gain.setTargetAtTime(
        s.foot ? 0.004 : 0.029 + speed * 0.00039,
        t,
        0.05,
      );
      filter.frequency.setTargetAtTime(155 + speed * 11, t, 0.08);
      rpm.forEach((o, i) =>
        o.frequency.setTargetAtTime(
          [1, 1.013, 2, 3][i] * (32 + speed * 1.19 + (speed % 11) * 3.7),
          t,
          0.055,
        ),
      );
      hiss.gain.setTargetAtTime(
        0.009 + speed * 0.0018 + Math.abs(s.car.slip) * 0.02 + s.impact,
        t,
        0.035,
      );
      if (s.impact > impact) tone(60, 0.34, "triangle", 0.7);
      impact = s.impact;
      const o = s.foot ? s.person : s.car;
      if (
        !s.paused &&
        t > bell &&
        s.trams.some(
          (tram) =>
            Math.abs(o.z - tram.z) < 18 &&
            (o.x - tram.x) * tram.dir > 14 &&
            (o.x - tram.x) * tram.dir < 28,
        )
      ) {
        bell = t + 5;
        tone(933, 0.77, "sine", 0.083);
        tone(1396, 0.66, "sine", 0.044);
      }
      let key = s.phase + s.stage;
      if (last && key !== last) {
        tone(s.phase === "failed" ? 165 : 660);
        if (s.phase === "won") tone(990, 0.85);
      }
      last = key;
    },
  };
}
