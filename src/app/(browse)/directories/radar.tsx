import { DIRECTORY_GROUPS, type Directory, type DirectoryGroup } from "@/lib/directories";
import styles from "./directories.module.css";

const SHORT: Record<DirectoryGroup, string> = { launch: "LAUNCH", directory: "SOFTWARE", ai: "AI", review: "REVIEWS", community: "COMMUNITY" };
const C = 150;
const R = 128;

/** Small stable hash, so every blip keeps its place between renders. */
function hash(s: string, seed = 0) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

const point = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};

/**
 * Air-traffic radar: one blip per directory. Sector = type; distance from the centre = domain rating
 * (higher DR sits closer). Directories without a DR orbit the outer band. Decorative: the board
 * below holds the same information as text.
 */
export function Radar({ directories }: { directories: Directory[] }) {
  const groups = Object.keys(DIRECTORY_GROUPS) as DirectoryGroup[];
  const span = 360 / groups.length;

  return (
    <svg viewBox="0 0 300 300" className={styles.radar} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="radar-glow">
          <stop offset="0%" style={{ stopColor: "var(--radar, #c6ff3d)" }} stopOpacity="0.16" />
          <stop offset="100%" style={{ stopColor: "var(--radar, #c6ff3d)" }} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--radar, #c6ff3d)" }} stopOpacity="0" />
          <stop offset="100%" style={{ stopColor: "var(--radar, #c6ff3d)" }} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <circle cx={C} cy={C} r={R} fill="url(#radar-glow)" />
      {[0.25, 0.5, 0.75, 1].map((f) => <circle key={f} cx={C} cy={C} r={R * f} className={styles.ring} />)}
      {groups.map((g, i) => {
        const [x, y] = point(i * span, R);
        const [lx, ly] = point(i * span + span / 2, R * 1.09);
        return (
          <g key={g}>
            <line x1={C} y1={C} x2={x} y2={y} className={styles.spoke} />
            <text x={lx} y={ly} className={styles.sector} textAnchor="middle" dominantBaseline="middle">{SHORT[g]}</text>
          </g>
        );
      })}
      <g className={styles.sweep}>
        <path d={`M${C} ${C} L${C} ${C - R} A${R} ${R} 0 0 1 ${point(40, R).join(" ")} Z`} fill="url(#radar-sweep)" />
      </g>
      {directories.map((d) => {
        const i = groups.indexOf(d.category);
        const deg = i * span + 6 + hash(d.slug) * (span - 12);
        const r = d.dr != null ? R * (0.12 + 0.78 * (1 - d.dr / 100)) : R * (0.6 + hash(d.slug, 7) * 0.32);
        const [x, y] = point(deg, r);
        return <circle key={d.slug} cx={x.toFixed(1)} cy={y.toFixed(1)} r={d.dr != null && d.dr >= 80 ? 4 : 3} className={styles.blip} data-cost={d.cost} style={{ animationDelay: `${(deg / 360) * 4}s` }} />;
      })}
      <circle cx={C} cy={C} r="3" style={{ fill: "var(--radar, #c6ff3d)" }} />
    </svg>
  );
}
