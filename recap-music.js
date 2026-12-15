import { startMusic } from "./site-audio.js?v=5669d2631b0d1b89";

// Milliseconds on the uninterrupted score. Only explicit navigation moves the playhead.
export const score = {
  teams: 4040,
  councils: 6320,
  cast: 59640,
  awards: 66560,
  jury: 201840,
  vote: 203440,
  verdict: 228800,
  winner: 230840,
};

export function createRecapMusic(signal) {
  const { track, stop } = startMusic("assets/audio/sweet-revenge.mp3?v=5669d2631b0d1b89");
  const level = .2;
  track.volume = level;
  let pending = null;
  let fadeFrame;

  // Absorb timer jitter in the time a scene stays on screen. Bound both ends
  // so a late or unavailable audio stream never stalls or skips a scene.
  function delayUntil(targetMs, duration) {
    if (pending !== null || track.paused || track.seeking || track.error || !track.readyState) {
      return duration;
    }
    const left = targetMs - track.currentTime * 1000;
    return Math.max(duration * .55, Math.min(duration + 900, left));
  }

  function fade(to, duration, done) {
    cancelAnimationFrame(fadeFrame);
    const from = track.volume;
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      track.volume = from + (to - from) * t;
      if (t < 1) fadeFrame = requestAnimationFrame(tick);
      else done?.();
    }
    fadeFrame = requestAnimationFrame(tick);
  }

  function seek() {
    if (pending === null || !Number.isFinite(track.duration) || track.error) return;
    track.volume = 0;
    track.currentTime = Math.min(pending / 1000, track.duration);
    pending = null;
  }

  function resume() {
    if (track.paused && !track.ended && !track.error && !signal.aborted) {
      void track.play().catch(() => {});
    }
  }

  function jump(targetMs, play = true) {
    if (signal.aborted || track.error) return;
    pending = targetMs;
    cancelAnimationFrame(fadeFrame);
    if (track.paused || track.muted || !track.readyState || !track.volume) seek();
    else fade(0, 45, seek);
    if (play) resume();
  }

  track.addEventListener("loadedmetadata", seek, { signal });
  track.addEventListener("seeked", () => {
    if (pending === null) fade(level, 90);
  }, { signal });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(fadeFrame);
    stop();
  }, { once: true });

  return { delayUntil, jump, resume, pause: () => track.pause() };
}
