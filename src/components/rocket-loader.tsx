import styles from "./rocket-loader.module.css";

/**
 * Route loading state: a small, shaded rocket hovering on a flickering flame with exhaust puffs drifting away.
 * Pure SVG + CSS (no JS), so loading.tsx shows it instantly. Theme-aware; motion stops for reduced-motion users.
 */
export function RocketLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <svg viewBox="0 0 48 96" className={styles.rocket} aria-hidden="true">
        <defs>
          <linearGradient id="rl-hull" x1="0" x2="1">
            <stop offset="0" stopColor="#c9c3e4" />
            <stop offset="0.35" stopColor="#ffffff" />
            <stop offset="0.7" stopColor="#ece9f7" />
            <stop offset="1" stopColor="#a49cc8" />
          </linearGradient>
          <linearGradient id="rl-fin" x1="0" x2="1">
            <stop offset="0" stopColor="#4c2fd6" />
            <stop offset="1" stopColor="#8b74ff" />
          </linearGradient>
          <radialGradient id="rl-flame" cx="0.5" cy="0.15" r="0.9">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.25" stopColor="#fff1b8" />
            <stop offset="0.55" stopColor="#ffb547" />
            <stop offset="1" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rl-glass" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#8fd3ff" />
            <stop offset="1" stopColor="#1b1440" />
          </radialGradient>
        </defs>
        <g className={styles.smoke}><circle cx="18" cy="86" r="4" /><circle cx="30" cy="88" r="3.5" /><circle cx="24" cy="92" r="3" /></g>
        <path className={styles.flame} d="M17 60 C17 72 21 80 24 88 C27 80 31 72 31 60 Z" fill="url(#rl-flame)" />
        <path className={styles.flameCore} d="M20.5 60 C20.5 67 22.5 71 24 76 C25.5 71 27.5 67 27.5 60 Z" />
        <path d="M14 44 L5 60 L15 57 Z M34 44 L43 60 L33 57 Z" fill="url(#rl-fin)" />
        <path d="M24 2 C35 13 37 30 35 58 L13 58 C11 30 13 13 24 2 Z" fill="url(#rl-hull)" />
        <path d="M24 2 C29 7 32 12 33.5 18 L14.5 18 C16 12 19 7 24 2 Z" fill="url(#rl-fin)" />
        <circle cx="24" cy="31" r="5.5" fill="url(#rl-glass)" stroke="#5b3df5" strokeWidth="2" />
        <path d="M21.5 29 a3 3 0 0 1 3 -1.8" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.9" />
        <rect x="13.5" y="48" width="21" height="3" rx="1" className={styles.stripe} />
        <path d="M19 58 h10 l-1.5 3 h-7 Z" fill="#3a3166" />
        <path d="M24 34 v24" stroke="#000" strokeOpacity="0.05" strokeWidth="1" />
      </svg>
      <p className={styles.label}>{label}<span className={styles.dots} aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
    </div>
  );
}
