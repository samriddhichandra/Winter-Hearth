import { TUNE } from "./constants.js";

export function createAudioEngine({ onMutedChange } = {}) {
  let context = null, master = null, muted = false, station = 0, disposed = false, worldTimer = null, worldActive = false, worldId = "village";
  const getContext = () => {
    if (disposed || typeof window === "undefined") return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      if (!context) { context = new AudioContextClass(); master = context.createGain(); master.connect(context.destination); master.gain.value = muted ? 0 : 1; }
      if (context.state === "suspended") context.resume()?.catch?.(() => {});
      return context;
    } catch { return null; }
  };
  const playTone = (frequency, duration = 0.3, delay = 0, type = "sine", volume = 0.1) => {
    const ctx = getContext(); if (!ctx || muted) return;
    try {
      const oscillator = ctx.createOscillator(), gain = ctx.createGain(), at = ctx.currentTime + Math.max(0, delay);
      oscillator.type = type; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(Math.max(0.0001, volume), at); gain.gain.exponentialRampToValueAtTime(0.001, at + Math.max(0.03, duration));
      oscillator.connect(gain); gain.connect(master); oscillator.onended = () => { try { oscillator.disconnect(); gain.disconnect(); } catch {} };
      oscillator.start(at); oscillator.stop(at + Math.max(0.03, duration));
    } catch {}
  };
  const playBells = () => [0, 0.1, 0.2].forEach((delay) => [2093, 2794].forEach((frequency) => playTone(frequency, 0.2, delay, "triangle", 0.04)));
  const playSizzle = (duration = 0.35) => {
    const ctx = getContext(); if (!ctx || muted) return;
    try {
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      const buffer = ctx.createBuffer(1, Math.max(1, Math.ceil(ctx.sampleRate * duration)), ctx.sampleRate), samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (Math.random() < 0.03 ? 1 : 0.25);
      source.buffer = buffer; filter.type = "highpass"; filter.frequency.value = 3500; gain.gain.value = 0.07;
      source.connect(filter); filter.connect(gain); gain.connect(master); source.onended = () => { try { source.disconnect(); filter.disconnect(); gain.disconnect(); } catch {} }; source.start();
    } catch {}
  };
  const playPour = () => { [392, 494, 587].forEach((f, i) => playTone(f, 0.6, i * 0.3, "sine", 0.05)); playSizzle(0.9); };
  const playWhistle = () => { [523, 659].forEach((frequency, i) => playTone(frequency, 1.15, i * 0.16, "sine", 0.075)); };
  const playTrainAccent = () => { if (muted || !worldActive || disposed) return; playTone(72, 1.4, 0, "triangle", 0.018); playTone(523, 1.2, 0.08, "sine", 0.018); playTone(659, 1.35, 0.2, "sine", 0.014); };
  const playWaterLap = () => {
    const ctx = getContext(); if (!ctx || muted) return;
    try {
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      const duration = 1.6, buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate), samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / samples.length);
      source.buffer = buffer; filter.type = "lowpass"; filter.frequency.value = 460;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.linearRampToValueAtTime(0.018, ctx.currentTime + 0.35); gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + duration);
      source.connect(filter); filter.connect(gain); gain.connect(master); source.onended = () => { try { source.disconnect(); filter.disconnect(); gain.disconnect(); } catch {} }; source.start();
    } catch {}
  };
  const playHouseboatAmbience = () => {
    const ctx = getContext(); if (!ctx || muted) return;
    try {
      const duration = 2.8, buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate), samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (0.45 + 0.55 * Math.sin(Math.PI * i / samples.length));
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = buffer; filter.type = "lowpass"; filter.frequency.value = 720;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 0.45); gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + duration);
      source.connect(filter); filter.connect(gain); gain.connect(master); source.onended = () => { try { source.disconnect(); filter.disconnect(); gain.disconnect(); } catch {} }; source.start();
      const crackle = ctx.createBufferSource(), noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.1), ctx.sampleRate), values = noise.getChannelData(0);
      for (let i = 0; i < values.length; i++) values[i] = (Math.random() * 2 - 1) * (Math.random() < 0.035 ? 1 : 0.12);
      const high = ctx.createBiquadFilter(), emberGain = ctx.createGain(); crackle.buffer = noise; high.type = "bandpass"; high.frequency.value = 1450; emberGain.gain.value = 0.012;
      crackle.connect(high); high.connect(emberGain); emberGain.connect(master); crackle.onended = () => { try { crackle.disconnect(); high.disconnect(); emberGain.disconnect(); } catch {} }; crackle.start();
    } catch {}
  };
  const scheduleWorldAccent = () => {
    clearTimeout(worldTimer);
    if (muted || disposed || !["station", "dallake", "houseboat"].includes(worldId)) return;
    worldTimer = setTimeout(() => {
      if (worldId === "station") playTrainAccent();
      else if (worldId === "houseboat") playHouseboatAmbience();
      else { playWaterLap(); playTone([784, 988, 1175][Math.floor(Math.random() * 3)], 1.8, 0.2, "sine", 0.012); }
      scheduleWorldAccent();
    }, worldId === "dallake" || worldId === "houseboat" ? 8500 : 12500);
  };
  const playWindChimes = () => [1047, 1319, 1568, 1976, 1760].forEach((f, i) => playTone(f, 1.1, i * 0.12, "sine", 0.035));
  const playOwlHoot = () => { playTone(523, 0.45, 0, "sine", 0.045); playTone(392, 0.7, 0.35, "sine", 0.04); };
  const playPupBark = () => { playTone(360, 0.09, 0, "triangle", 0.035); playTone(480, 0.12, 0.11, "triangle", 0.03); };
  const playLanternLaunch = () => [587, 784, 988, 1175].forEach((f, i) => playTone(f, 0.7, i * 0.1, "sine", 0.035));
  const playCameraShutter = () => {
    const ctx = getContext(); if (!ctx || muted) return;
    try {
      const at = ctx.currentTime, noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.09), ctx.sampleRate), samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = noise; filter.type = "highpass"; filter.frequency.value = 900; gain.gain.setValueAtTime(0.16, at); gain.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
      source.connect(filter); filter.connect(gain); gain.connect(master); source.onended = () => { try { source.disconnect(); filter.disconnect(); gain.disconnect(); } catch {} }; source.start(at);
    } catch {}
    [1568, 2093, 2637].forEach((frequency, i) => playTone(frequency, 0.8, 0.04 + i * 0.12, "sine", 0.045));
  };
  return {
    playTone, playBells, playSizzle, playPour, playWhistle, playCameraShutter, playWindChimes, playOwlHoot, playPupBark, playLanternLaunch,
    setWorld(nextWorldId) { worldId = nextWorldId; worldActive = nextWorldId === "station"; scheduleWorldAccent(); },
    setStation(value) { station = Math.max(0, Math.min(2, value | 0)); return station; },
    playStationBeat(selectedStation = station, index = 0) {
      const frequency = TUNE[index % TUNE.length];
      if (selectedStation === 1) {
        if (index % 6 === 0) playSizzle(0.3);
        if (index % 40 === 20) { playTone(48, 2.5, 0, "sine", 0.12); playTone(61, 2, 0.2, "triangle", 0.05); }
        if (index % 17 === 5) [1568, 2093, 2637].forEach((f, j) => playTone(f, 1.2, j * 0.18, "sine", 0.02));
      } else if (frequency) {
        playTone(frequency * (selectedStation === 2 ? 1.5 : 1), selectedStation === 2 ? 0.3 : 1.1, 0, "sine", 0.03);
        playTone(frequency * 2, selectedStation === 2 ? 0.2 : 0.5, 0, "triangle", 0.012);
      }
      if (selectedStation === 2) playTone(index % 4 < 2 ? 82 : 123, 0.16, 0, "sine", index % 2 ? 0.06 : 0.11);
    },
    getStation() { return station; },
    toggleMute() { muted = !muted; try { if (master) master.gain.value = muted ? 0 : 1; } catch {} scheduleWorldAccent(); onMutedChange?.(muted); return muted; },
    resume() { getContext(); },
    dispose() { disposed = true; clearTimeout(worldTimer); try { context?.close()?.catch?.(() => {}); } catch {} context = master = null; },
  };
}
