import styles from "./launchpad.module.css";

const s = styles;

/** A rocket under inspection. It stands on whatever sits below it: on /tools, the address bar is the pad. */
export function Launchpad() {
  return (
    <svg viewBox="0 0 290 250" className={s.art} aria-hidden="true" focusable="false">
      {/* service tower */}
      <path d="M226 250V70M254 250V70M226 70h28M226 100l28 30-28 30 28 30-28 30 28 30M254 100l-28 30 28 30-28 30 28 30-28 30M240 70V48" className={s.tower} />
      <path d="M226 118h-42M226 176h-42" className={s.arm} />
      <circle cx="240" cy="45" r="4" className={s.beacon} />

      {/* rocket */}
      <path d="M124 168c-18 10-26 28-26 60l26-14ZM184 168c18 10 26 28 26 60l-26-14Z" className={s.fin} />
      <path d="M154 18c24 26 32 56 32 92v108h-64V110c0-36 8-66 32-92Z" className={s.body} />
      <path d="M154 18c24 26 32 56 32 92v108h-18V110c0-36-4-66-14-92Z" className={s.shade} />
      <path d="M154 18c13 14 21 29 26 46h-52c5-17 13-32 26-46Z" className={s.fin} />
      <circle cx="154" cy="104" r="15" className={s.port} /><path d="M146 99a10 10 0 0 1 8-5" className={s.glint} />
      <path d="M122 190h64" className={s.stripe} />
      <path d="M138 218h32l7 18h-46Z" className={s.nozzle} />
      <g className={s.steam}><circle cx="112" cy="243" r="11" /><circle cx="132" cy="246" r="9" /><circle cx="176" cy="246" r="9" /><circle cx="197" cy="242" r="12" /></g>

      {/* inspection notes */}
      <path d="M82 56h30l20 2" className={s.wire} /><circle cx="134" cy="58" r="3.5" className={s.ok} />
      <path d="M82 106h52" className={s.wire} /><circle cx="137" cy="106" r="3.5" className={s.ok} />
      <path d="M82 158h44" className={s.wire} /><circle cx="130" cy="158" r="4.5" className={s.bad} />
      <g className={s.notes}>
        <text x="76" y="60">title ok</text>
        <text x="76" y="110">https ok</text>
        <text x="76" y="162" className={s.badText}>no og:image</text>
      </g>
    </svg>
  );
}
