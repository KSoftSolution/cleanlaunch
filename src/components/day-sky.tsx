import styles from "./day-sky.module.css";

/**
 * Day backdrop for the page heroes (home, launches, directories, tools): a soft sun and shaded, drifting clouds.
 * Shown only in the light theme (CSS); in dark mode the hero keeps its night scene, with a moon where the sun was on browsing pages (`moon={false}` where art already fills that corner). Decorative and static, one per page.
 * The hero must be `position: relative; isolation: isolate; overflow: hidden`.
 */
export function DaySky({ moon = true }: { moon?: boolean }) {
  const cloud = (id: string, puffs: [number, number, number][]) => (
    <g filter="url(#cl-soft)">
      {puffs.map(([cx, cy, r], i) => <circle key={`${id}s${i}`} cx={cx} cy={cy + r * 0.18} r={r} fill="url(#cl-shade)" />)}
      {puffs.map(([cx, cy, r], i) => <circle key={`${id}${i}`} cx={cx} cy={cy} r={r} fill="url(#cl-body)" />)}
    </g>
  );
  return (
    <>
    {moon && <i className={styles.moon} aria-hidden="true" />}
    <svg className={styles.sky} viewBox="0 0 800 400" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="cl-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset="0.16" stopColor="#fff3c4" />
          <stop offset="0.22" stopColor="#ffe08a" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffd27a" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cl-body" cx="0.45" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#fbf8f3" />
          <stop offset="1" stopColor="#ece4d8" />
        </radialGradient>
        <radialGradient id="cl-shade" cx="0.5" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#d9cfc2" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d9cfc2" stopOpacity="0" />
        </radialGradient>
        <filter id="cl-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <circle cx="700" cy="70" r="190" fill="url(#cl-sun)" />
      <g>{cloud("a", [[520, 96, 26], [552, 78, 36], [596, 84, 32], [630, 100, 22], [572, 104, 26], [500, 108, 16]])}</g>
      <g>{cloud("b", [[650, 150, 18], [676, 138, 26], [708, 144, 22], [732, 156, 15], [690, 160, 18]])}</g>
      <g>{cloud("c", [[380, 340, 20], [410, 324, 30], [448, 330, 26], [476, 344, 18], [428, 350, 20], [356, 350, 13]])}</g>
    </svg>
    </>
  );
}
