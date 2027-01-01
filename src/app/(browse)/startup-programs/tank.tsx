import styles from "./programs.module.css";

/** Logos that float in the fuel: [slug, x, distance below the surface, size, delay]. */
const FLOAT: [string, number, number, number, number][] = [
  ["aws", 44, 14, 38, 0], ["nvidia", 104, 30, 34, -1.6], ["google", 62, 64, 34, -3.1],
  ["microsoft", 118, 80, 30, -2.2], ["cloudflare", 42, 112, 30, -4], ["posthog", 92, 126, 30, -0.8],
];

/** The rocket's fuel tank. The level follows the chosen stage; the logos ride on the fuel. Decorative. */
export function Tank({ level }: { level: number }) {
  const top = 212 - 190 * level;
  return (
    <svg className={styles.tank} viewBox="0 0 220 240" aria-hidden="true">
      <defs>
        <clipPath id="tank-in"><rect x="32" y="16" width="126" height="200" rx="34" /></clipPath>
        <linearGradient id="tank-fuel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a83ff" /><stop offset="1" stopColor="#4a2be0" /></linearGradient>
        <linearGradient id="tank-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.4" /><stop offset="0.2" stopColor="#fff" stopOpacity="0" /><stop offset="0.85" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.16" /></linearGradient>
      </defs>
      <path className={styles.hose} d="M158 176 h22 a14 14 0 0 0 14 -14 V72 a10 10 0 0 1 20 0 v18" />
      <path className={styles.pump} d="M206 88 h16 v20 h-16z" />
      <rect className={styles.glass} x="28" y="12" width="134" height="208" rx="38" />
      <g clipPath="url(#tank-in)">
        <g className={styles.fuel} style={{ transform: `translateY(${top}px)` }}>
          <path className={styles.waveBack} d="M-130 2 q31.5 -12 63 0 t63 0 t63 0 t63 0 t63 0 t63 0 V230 H-130Z" />
          <path className={styles.wave} fill="url(#tank-fuel)" d="M-130 6 q31.5 10 63 0 t63 0 t63 0 t63 0 t63 0 t63 0 V230 H-130Z" />
          {FLOAT.map(([slug, x, y, size, delay]) => (
            <g key={slug} className={styles.float} style={{ animationDelay: `${delay}s` }}>
              <rect x={x} y={y} width={size} height={size} rx={size * 0.28} fill="#fff" />
              <image href={`/programs/${slug}.webp`} x={x + size * 0.17} y={y + size * 0.17} width={size * 0.66} height={size * 0.66} />
            </g>
          ))}
        </g>
      </g>
      <rect x="32" y="16" width="126" height="200" rx="34" fill="url(#tank-shine)" />
      {[0.25, 0.5, 0.75].map((m) => <path key={m} className={styles.mark} d={`M138 ${212 - 190 * m} h14`} />)}
    </svg>
  );
}
