import styles from "./astronaut.module.css";

/** One padded suit limb: four strokes of the same line, dark to light, read as a lit cylinder like the rocket's body. */
function Limb({ d, w }: { d: string; w: number }) {
  const line = { d, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <>
      <path {...line} stroke="#5f5a7c" strokeWidth={w} />
      <path {...line} stroke="#a9a4c0" strokeWidth={w - 2} />
      <path {...line} stroke="#e9e6f2" strokeWidth={w * 0.66} transform="translate(-1.6 -1.8)" />
      <path {...line} stroke="#fff" strokeWidth={w * 0.26} transform="translate(-3.4 -3.8)" />
    </>
  );
}

/** Moon boot, side on: ankle ring, padded upper, toe cap, ridged sole. Drawn around the ankle at 0,0 with the toe to the left. */
function Boot({ at }: { at: string }) {
  return (
    <g transform={at}>
      <path d="M-13-6H13V13q0 6-6 6H-23q-7 0-7-6 1-8 10-9 7-1 7-10z" fill="url(#as-shell)" stroke="#5f5a7c" strokeWidth="1" />
      <path d="M-30 13q1-8 10-9 4 0 6-4 3 9-3 19h-6q-7 0-7-6z" fill="#8f8aa8" opacity="0.45" />
      <path d="M-12 3q9 5 24 2M-9 10q8 3 21 1" stroke="#8983a6" strokeWidth="1.4" fill="none" />
      <path d="M-31 17q21 3 45 0v4q0 5-5 5H-25q-6 0-6-6z" fill="#2f2a4a" />
      <path d="M-24 26v-4M-17 26v-4M-10 26v-4M-3 26v-4M4 26v-4" stroke="#6c6690" strokeWidth="1.6" />
      <rect x="-15.5" y="-10" width="31" height="7" rx="3.5" fill="#5b3df5" /><path d="M-11-7.800h9" stroke="#b7a6ff" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

/** Padded glove, open hand with four fingers and a thumb. Drawn around the wrist at 0,0 with the fingers up and the thumb to the right. */
function Glove({ at }: { at: string }) {
  const fingers = "M-8-13L-14.5-23M-3.2-15L-5.6-28.5M2.6-15L4-28.5M7-12.5L12.5-22.5M8-5L17.5-9.5";
  return (
    <g transform={at} strokeLinecap="round" fill="none">
      <path d={fingers} stroke="#5f5a7c" strokeWidth="6.6" /><path d={fingers} stroke="#d5d1e2" strokeWidth="4.9" />
      <path d="M-10-2Q-13-17 0-18T10-3Q6 3 0 3T-10-2z" fill="url(#as-shell)" stroke="#5f5a7c" strokeWidth="1" />
      <path d="M-14.3-22.7l-.2-.3M-5.5-28l-.1-.5M3.9-28l.1-.5M12.3-22.1l.2-.4M17-9.3l.5-.2" stroke="#6a4cf5" strokeWidth="4.5" />
      <path d="M-5-7q5 3 10 0" stroke="#8983a6" strokeWidth="1.4" />
    </g>
  );
}

/**
 * The founder in our story ("every founder is an astronaut, we're the launchpad"): a spacewalker drawn with the
 * same light and materials as the launch-pad rocket. The gold visor mirrors a horizon and a rocket climbing.
 * `tether` says what the line is fixed to: the launch tower on its right, or the winning product below.
 * Drawn inline, so it costs no request; decorative, motion is CSS only.
 */
export function Astronaut({ className, tether }: { className?: string; tether: "tower" | "winner" }) {
  return (
    <svg viewBox="0 0 200 230" className={`${styles.astronaut} ${className ?? ""}`} data-tether={tether} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="as-shell" cx="0.34" cy="0.26" r="0.85"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#ebe8f4" /><stop offset="0.82" stopColor="#aca7c4" /><stop offset="1" stopColor="#67628a" /></radialGradient>
        <linearGradient id="as-torso" x1="0" x2="1"><stop offset="0" stopColor="#a8a3bf" /><stop offset="0.22" stopColor="#fff" /><stop offset="0.55" stopColor="#eeebf6" /><stop offset="0.85" stopColor="#b0abc6" /><stop offset="1" stopColor="#6f6a8a" /></linearGradient>
        <linearGradient id="as-pack" x1="0" x2="1"><stop offset="0" stopColor="#7d7896" /><stop offset="0.3" stopColor="#c9c5d8" /><stop offset="1" stopColor="#4d4868" /></linearGradient>
        <linearGradient id="as-gold" x1="0.2" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor="#3a1f6e" /><stop offset="0.42" stopColor="#8a3f8f" /><stop offset="0.66" stopColor="#f08a4b" /><stop offset="0.8" stopColor="#ffd98a" /><stop offset="1" stopColor="#7a4a1c" /></linearGradient>
      </defs>
      <path className={styles.line} d={tether === "tower" ? "M128 142C156 190 190 118 226 146S276 186 300 150" : "M128 142C172 160 166 214 134 238S94 262 100 292"} />
      <g className={styles.body}>
        {/* life-support pack */}
        <rect x="58" y="62" width="84" height="86" rx="13" fill="url(#as-pack)" />
        <path d="M66 58h16v8H66zM118 58h16v8h-16z" fill="#4d4868" />

        {/* far leg, far arm */}
        <Limb d="M112 144L124 174L112 204" w={27} />
        <path d="M112 166q12 5 24-2M112 183q9 6 21 4" stroke="#8983a6" strokeWidth="1.5" fill="none" />
        <Boot at="translate(112 203) rotate(8) scale(-1 1)" />
        <Limb d="M134 88L160 98L178 76" w={23} />
        <path d="M150 88q-3 10 1 20M165 78l14 10" stroke="#8983a6" strokeWidth="1.5" fill="none" />
        <path d="M166 84l17 11" stroke="#6a4cf5" strokeWidth="4" />
        <Glove at="translate(178 73) rotate(28) scale(-0.92 0.92)" />

        {/* near leg */}
        <Limb d="M86 144L74 176L50 194" w={28} />
        <path d="M66 158q10 8 26 6M62 171q7 9 20 12" stroke="#8983a6" strokeWidth="1.5" fill="none" />
        <Boot at="translate(51 193) rotate(34)" />

        {/* torso */}
        <path d="M66 92q2-14 34-14t34 14l2 48q-2 14-36 14t-36-14z" fill="url(#as-torso)" />
        <path d="M65 134q35 10 70 0l0.5 7q-35 11-71 0z" fill="#4a2de0" />
        <path d="M74 84l5 48M126 84l-5 48" stroke="#8983a6" strokeWidth="1.5" />
        <rect x="81" y="101" width="38" height="25" rx="4" fill="#d5d1e2" stroke="#7d7896" />
        <rect x="85" y="105" width="17" height="10" rx="1.5" fill="#1a1636" /><path d="M87 112l4-4 3 2 5-4" stroke="#8ff0ff" strokeWidth="1.5" fill="none" />
        <circle cx="108" cy="108" r="2.6" fill="#ff5a3c" /><circle cx="114.5" cy="108" r="2.6" fill="#5b3df5" /><path d="M86 120h28" stroke="#7d7896" strokeWidth="2" />
        <path d="M81 118Q60 120 63 98" stroke="#5b3df5" strokeWidth="3.5" fill="none" /><path d="M119 118q19 2 18-18" stroke="#ff7a59" strokeWidth="3.5" fill="none" />

        {/* near arm */}
        <g className={styles.wave}>
          <Limb d="M67 90L38 98L24 70" w={24} />
          <path d="M50 84q-3 11 2 22M24 86q8 0 16-6" stroke="#8983a6" strokeWidth="1.5" fill="none" />
          <path d="M16 78l20-8" stroke="#6a4cf5" strokeWidth="4" />
          <Glove at="translate(24 68) rotate(-16)" />
        </g>

        {/* helmet */}
        <ellipse cx="100" cy="80" rx="27" ry="8" fill="#5f5a7c" /><ellipse cx="100" cy="77.5" rx="26" ry="7" fill="#d9d6e6" />
        <circle cx="100" cy="45" r="36" fill="url(#as-shell)" />
        <rect x="59" y="36" width="9" height="20" rx="4" fill="#8f8aa8" /><rect x="132" y="36" width="9" height="20" rx="4" fill="#5f5a7c" />
        <rect x="71" y="22" width="58" height="47" rx="22" fill="#4d4868" /><rect x="73.5" y="24.5" width="53" height="42" rx="19.5" fill="url(#as-gold)" />
        <path d="M76 54q24-9 48 0-5 12-19 12.500H94Q80 66 76 54z" fill="#1d1238" opacity="0.6" />
        <path d="M106 53q-1-10 3-15 4 5 3 15z" fill="#fff" /><path d="M107.5 53h3l-1.5 8z" fill="#ffe6a8" />
        <path d="M79 42q1-11 12-14" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.8" /><circle cx="78.5" cy="48" r="1.8" fill="#fff" opacity="0.8" />
        <path d="M74 17q26-15 52 0" stroke="#5b3df5" strokeWidth="3.5" fill="none" />
      </g>
    </svg>
  );
}
