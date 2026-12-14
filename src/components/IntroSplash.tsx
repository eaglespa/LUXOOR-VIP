import React, { useEffect, useState } from 'react';

export const IntroSplash: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen: string | null = null;
    try { seen = sessionStorage.getItem('go-voyago-intro-seen'); } catch { seen = '1'; }
    if (seen) { setVisible(false); return; }
    const hold = reduced ? 250 : 1100;
    const t1 = window.setTimeout(() => setLeaving(true), hold);
    const t2 = window.setTimeout(() => {
      try { sessionStorage.setItem('go-voyago-intro-seen', '1'); } catch {}
      setVisible(false);
    }, hold + (reduced ? 50 : 400));
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, []);

  if (!visible) return null;
  const skip = () => {
    try { sessionStorage.setItem('go-voyago-intro-seen', '1'); } catch {}
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 250);
  };
  return (
    <div role="dialog" aria-label="GO VOYAGO" onClick={skip}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#0B131E] cursor-pointer transition-opacity duration-500 ${leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="intro-logo text-center px-6">
        <img src="/assets/go-voyago-logo-vg.webp" alt="GO VOYAGO — Tours, Apartments, Transfers" width={900} height={620}
          className="w-[min(82vw,460px)] h-auto mx-auto bg-[#F5EFE3] rounded-[28px] px-8 py-6 shadow-[0_25px_70px_rgba(214,173,96,0.28)]" />
        <div className="intro-line mx-auto mt-2 h-px w-44 bg-gradient-to-r from-transparent via-[#D6AD60] to-transparent" />
        <p className="mt-4 text-[11px] tracking-[0.35em] uppercase text-[#D6AD60]">Tours · Apartments · Transfers</p>
      </div>
      <button type="button" onClick={(e) => { e.stopPropagation(); skip(); }}
        className="absolute bottom-6 end-6 text-xs tracking-widest uppercase text-stone-300 border border-stone-700 hover:border-[#D6AD60] hover:text-[#D6AD60] rounded-full px-4 py-2 transition-colors">
        Skip
      </button>
      <style>{`
        @keyframes introIn { from { opacity:0; transform: translateY(18px) scale(.96); } to { opacity:1; transform:none; } }
        @keyframes introLine { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .intro-logo { animation: introIn .9s cubic-bezier(.22,1,.36,1) both; }
        .intro-line { animation: introLine 1.1s .35s cubic-bezier(.22,1,.36,1) both; }
        @media (prefers-reduced-motion: reduce) { .intro-logo,.intro-line { animation: none; } }
      `}</style>
    </div>
  );
};
