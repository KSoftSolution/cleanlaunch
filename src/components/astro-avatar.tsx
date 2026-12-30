/** A stable number from a name, so the same person always gets the same astronaut and colour. */
export function seedOf(name: string | null | undefined): number {
  let h = 2166136261;
  for (const c of (name ?? "").trim().toLowerCase()) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/** [sky from, sky to, visor, horizon, accent] */
const COLORS = [
  ["#7c5cff", "#2a1770", "#21124f", "#ff8a5c", "#ffd98a"], ["#ff7d9c", "#8a1f5c", "#3d1140", "#ffb199", "#fff0c2"], ["#4cc3ff", "#1a3f9c", "#10255c", "#5ee0e6", "#ffffff"], ["#ffbe55", "#c2410c", "#4a1d3f", "#ff9d5c", "#ffe9a8"],
  ["#d45cff", "#4c1590", "#2c0f5e", "#ff74b8", "#ffd1ec"], ["#6d7bff", "#141a55", "#0e1138", "#8c7bff", "#c9f0ff"], ["#ff8a5c", "#8f1d3f", "#40122f", "#ffc46b", "#fff3d0"], ["#42c9c0", "#12486b", "#0c2c47", "#7aa8ff", "#e2fbff"],
] as const;

/** What the visor mirrors. The visor is an ellipse at 32,33 (17 x 13.5); each scene stays inside it. */
const SCENES = [
  (c: string) => <g key="rocket"><path d="M37 37q-1.5-8 3-13 4.5 5 3 13z" fill="#fff" /><path d="M38.5 37h3l-1.5 5z" fill={c} /></g>,
  (c: string) => <g key="ringed"><circle cx="39" cy="30" r="4" fill={c} /><path d="M32.5 32.500q6.5 1 13-5" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" fill="none" /></g>,
  (c: string) => <g key="moon"><circle cx="39.5" cy="29.5" r="4.4" fill="#fff" /><circle cx="38" cy="28.5" r="1.1" fill={c} /><circle cx="41" cy="31" r=".9" fill={c} /></g>,
  (c: string) => <g key="comet"><path d="M31 34l10-7" stroke={c} strokeWidth="1.5" strokeLinecap="round" opacity=".7" /><circle cx="41.5" cy="26.7" r="2.2" fill="#fff" /></g>,
  (c: string) => <path key="star" d="M39.5 23.500l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.500z" fill={c} />,
];
const HORIZONS = [
  "M15.7 37q16-6 32.6 0-4 9.5-16.3 9.500T15.7 37z",
  "M15.7 37l7-5 6 5 7-4 5 3.5 6.9.5q-4 9.5-16.3 9.500T15.7 37z",
  "M15.7 37q8-5 15-1.500t17.6 1.500q-4 9.5-16.3 9.500T15.7 37z",
];

/** The picture of a member who hasn't added a photo: a helmet whose visor mirrors their own sky. Drawn here: no request, and no name goes to another service. */
export function AstroAvatar({ name, size }: { name: string | null | undefined; size: number }) {
  const s = seedOf(name);
  const [from, to, visor, horizon, accent] = COLORS[s % COLORS.length];
  return (
    // The sky is a CSS gradient, not an SVG one: SVG gradients need ids, which clash when many avatars share a page.
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" style={{ borderRadius: "50%", flexShrink: 0, display: "block", background: `linear-gradient(150deg, ${from}, ${to})` }}>
      <g fill="#fff" opacity=".85"><circle cx="9" cy="20" r="1" /><circle cx="54" cy="13" r="1.2" /><circle cx="58" cy="29" r=".8" /></g>
      <path d="M8 66q1-13 24-13t24 13z" fill="#d5d1e4" /><path d="M8 66q1-13 24-13-15 3-16 13z" fill="#fff" />
      <path d="M17 52q15 7 30 0v4q-15 7-30 0z" fill={horizon} />
      <rect x="6.5" y="26" width="6" height="14" rx="3" fill="#fff" /><rect x="51.5" y="26" width="6" height="14" rx="3" fill="#a9a4c0" />
      <circle cx="32" cy="32" r="22.5" fill="#b7b2cc" /><circle cx="30.8" cy="30.8" r="21.3" fill="#f6f4fb" />
      <ellipse cx="32" cy="33" rx="18.8" ry="15.3" fill="#8a85a6" />
      <ellipse cx="32" cy="33" rx="17" ry="13.5" fill={visor} />
      <path d={HORIZONS[(s >>> 8) % HORIZONS.length]} fill={horizon} />
      {SCENES[(s >>> 5) % SCENES.length](accent)}
      <path d="M19 31q1.5-6.5 8-8.3" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".85" />
    </svg>
  );
}
