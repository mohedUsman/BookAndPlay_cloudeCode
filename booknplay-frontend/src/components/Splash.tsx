import { useEffect, useState } from 'react';
import { Icon } from './ui/Icon';

const STORAGE_KEY = 'splashShown';
const PHRASE_MS = 900;
const FADE_OUT_MS = 300;
const PHRASES = ['book it.', 'play it.', 'smash it.'] as const;

function AnimatedPhrase({ text, impact = false }: { text: string; impact?: boolean }) {
  const chars = text.split('');
  return (
    <span className={`inline-flex ${impact ? 'animate-impact' : ''}`} aria-label={text}>
      {chars.map((ch, i) => (
        <span
          key={`${text}-${i}`}
          className="splash-letter inline-block bg-clip-text text-transparent bg-gradient-to-br from-white via-emerald-200 to-emerald-400 [text-shadow:0_4px_30px_rgba(16,185,129,0.55)]"
          style={{
            animationDelay: `${i * 35}ms`,
            backgroundSize: '200% 100%',
          }}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  );
}

export function Splash() {
  const [shouldShow, setShouldShow] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!shouldShow) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }

    const timers: number[] = [];
    PHRASES.forEach((_, i) => {
      timers.push(window.setTimeout(() => setPhraseIdx(i), i * PHRASE_MS));
    });
    timers.push(window.setTimeout(() => setFading(true), PHRASES.length * PHRASE_MS));
    timers.push(
      window.setTimeout(() => setShouldShow(false), PHRASES.length * PHRASE_MS + FADE_OUT_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [shouldShow]);

  if (!shouldShow) return null;

  const skip = () => {
    setFading(true);
    window.setTimeout(() => setShouldShow(false), FADE_OUT_MS);
  };

  const isImpact = phraseIdx === PHRASES.length - 1;

  return (
    <div
      onClick={skip}
      role="button"
      aria-label="Skip intro"
      className={`fixed inset-0 z-[100] flex items-center justify-center cursor-pointer overflow-hidden bg-slate-950 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Conic radial gradient core */}
      <div className="absolute inset-0 splash-conic" />

      {/* Pulsing blobs */}
      <div className="splash-blob splash-blob-1" />
      <div className="splash-blob splash-blob-2" />
      <div className="splash-blob splash-blob-3" />

      {/* Subtle dot grid */}
      <div className="absolute inset-0 splash-grid opacity-[0.18]" />

      {/* Drifting sport icons */}
      <span className="drifter" style={{ left: '6%',  bottom: '-40px', fontSize: 28, animationDuration: '3.2s' }}>⚽</span>
      <span className="drifter" style={{ left: '22%', bottom: '-40px', fontSize: 22, animationDuration: '3.6s', animationDelay: '0.4s' }}>🏏</span>
      <span className="drifter" style={{ left: '40%', bottom: '-40px', fontSize: 26, animationDuration: '3s',   animationDelay: '0.2s' }}>🎾</span>
      <span className="drifter" style={{ left: '60%', bottom: '-40px', fontSize: 24, animationDuration: '3.4s', animationDelay: '0.7s' }}>🏸</span>
      <span className="drifter" style={{ left: '78%', bottom: '-40px', fontSize: 22, animationDuration: '3.8s', animationDelay: '0.1s' }}>🏀</span>
      <span className="drifter" style={{ left: '92%', bottom: '-40px', fontSize: 26, animationDuration: '3.5s', animationDelay: '0.5s' }}>🏐</span>

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,rgba(2,6,23,0.78)_75%)]" />

      {/* "Impact" flash on the last phrase */}
      {isImpact && <div key="flash" className="absolute inset-0 splash-flash pointer-events-none" />}

      {/* Logo wordmark */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 flex items-center gap-2.5 text-white font-bold text-xl tracking-tight">
        <span className="relative inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/10 backdrop-blur ring-1 ring-white/20 splash-logo-spin">
          <Icon.Logo size={26} />
          <span className="absolute inset-0 rounded-2xl ring-2 ring-emerald-400/40 splash-logo-pulse" />
        </span>
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-emerald-200">BooknPlay</span>
      </div>

      {/* Phrases */}
      <div className="relative h-40 w-full flex items-center justify-center px-6">
        {PHRASES.map((phrase, i) => (
          <div
            key={phrase}
            className={`absolute transition-all duration-500 ease-out ${
              i === phraseIdx
                ? 'opacity-100 scale-100 blur-0 translate-y-0'
                : i < phraseIdx
                ? 'opacity-0 scale-90 -translate-y-8 blur-md'
                : 'opacity-0 scale-110 translate-y-8 blur-md'
            }`}
            style={{ willChange: 'transform, opacity, filter' }}
          >
            <span className="block text-5xl sm:text-7xl md:text-8xl font-black tracking-tight leading-none">
              {i === phraseIdx ? <AnimatedPhrase text={phrase} impact={i === PHRASES.length - 1} /> : null}
            </span>
          </div>
        ))}
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {PHRASES.map((_, i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === phraseIdx
                ? 'w-8 bg-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.7)]'
                : i < phraseIdx
                ? 'w-4 bg-emerald-400/60'
                : 'w-4 bg-white/15'
            }`}
          />
        ))}
      </div>

      {/* Skip hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.25em] uppercase text-white/40">
        tap to skip
      </div>
    </div>
  );
}
