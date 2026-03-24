export function playLevelUpSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";

    const now = ctx.currentTime;
    o.frequency.setValueAtTime(440, now);
    o.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    o.frequency.exponentialRampToValueAtTime(660, now + 0.24);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.38);
    o.onended = () => ctx.close().catch(() => {});
  } catch {
    // ignore (autoplay policies, etc.)
  }
}

