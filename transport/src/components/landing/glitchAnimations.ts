const GLITCH_KEYFRAMES: Keyframe[] = [
  {
    offset: 0,
    opacity: 0,
    clipPath: 'inset(0 100% 0 0)',
    transform: 'translateX(-0.05em)',
    textShadow: '-0.12em 0 0 rgba(47,99,255,0.8), 0.07em 0 0 rgba(17,17,17,0.25)',
  },
  {
    offset: 0.3,
    opacity: 1,
    clipPath: 'inset(0 38% 0 0)',
    transform: 'translateX(0.035em)',
    textShadow: '0.09em 0 0 rgba(47,99,255,0.65), -0.05em 0 0 rgba(17,17,17,0.3)',
  },
  {
    offset: 0.55,
    opacity: 0.8,
    clipPath: 'inset(0)',
    transform: 'translateX(-0.018em)',
    textShadow: '-0.045em 0 0 rgba(47,99,255,0.55), 0.025em 0 0 rgba(17,17,17,0.2)',
  },
  {
    offset: 0.78,
    opacity: 1,
    clipPath: 'inset(0)',
    transform: 'translateX(0.008em)',
    textShadow: '0.015em 0 0 rgba(47,99,255,0.35), none',
  },
  {
    offset: 1,
    opacity: 1,
    clipPath: 'inset(0)',
    transform: 'none',
    textShadow: 'none',
  },
];

export function playGlitchReveal(
  el: HTMLElement | null,
  delayMs: number,
  onDone?: () => void,
): Animation | null {
  if (!el) return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.classList.remove('ent');
    onDone?.();
    return null;
  }

  const anim = el.animate(GLITCH_KEYFRAMES, {
    duration: 900,
    delay: delayMs,
    easing: 'steps(14, end)',
    fill: 'backwards',
  });
  anim.onfinish = () => {
    el.classList.remove('ent');
    onDone?.();
  };
  return anim;
}

export function playFadeUp(
  el: HTMLElement | null,
  delayMs: number,
  durationMs: number,
  distancePx: number,
): Animation | null {
  if (!el) return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.classList.remove('ent');
    return null;
  }

  const anim = el.animate(
    [
      { opacity: 0, transform: `translateY(${distancePx}px)` },
      { opacity: 1, transform: 'none' },
    ],
    {
      duration: durationMs,
      delay: delayMs,
      easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
      fill: 'backwards',
    },
  );
  anim.onfinish = () => {
    el.classList.remove('ent');
  };
  return anim;
}

export function applyGlitchOut(
  lines: (HTMLElement | null)[],
  k: number,
): void {
  const jitterStep = Math.floor(k * 16);
  const pseudo = ((jitterStep * 9301 + 49297) % 233280) / 233280 - 0.5;
  const active = k > 0 && k < 1;

  lines.forEach((line, idx) => {
    if (!line) return;
    if (k <= 0) {
      line.style.transform = '';
      line.style.textShadow = '';
      line.style.clipPath = '';
      return;
    }
    const sign = idx % 2 === 0 ? 1 : -1;
    const o = active ? pseudo * 0.09 * sign : 0;
    const wipePct = Math.min(100, k * k * 100);
    line.style.transform = `translateX(${o.toFixed(4)}em)`;
    line.style.textShadow = active
      ? `${(-1.6 * o).toFixed(4)}em 0 0 rgba(47,99,255,${(0.7 * k + 0.15).toFixed(3)}), ${(0.8 * o).toFixed(4)}em 0 0 rgba(17,17,17,0.25)`
      : 'none';
    line.style.clipPath = `inset(0 ${wipePct.toFixed(2)}% 0 0)`;
  });
}
