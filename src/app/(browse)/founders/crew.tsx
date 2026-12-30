import Link from "next/link";
import { MakerAvatar } from "@/components/maker-avatar";
import type { Founder } from "@/lib/founders";
import styles from "./founders.module.css";

/** Where each face floats, in % of the scene, and how wide it is on a 300px scene. Biggest first: the list comes most upvoted first. */
const SEATS = [[73, 21, 84], [18, 42, 68], [80, 76, 60], [31, 85, 50], [38, 12, 46], [92, 50, 42], [7, 74, 40]] as const;

/** The most upvoted founders, floating around the rocket. Every face opens its founder; the list below holds the same links. */
export function Crew({ founders }: { founders: Founder[] }) {
  return (
    <div className={styles.crew}>
      <svg className={styles.orbits} viewBox="0 0 300 270" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="fo-body"><stop offset="0" stopColor="#a78bfa" /><stop offset=".6" stopColor="#6c4cf0" /><stop offset="1" stopColor="#4a2bc9" /></linearGradient>
          <linearGradient id="fo-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#ff7a3d" /><stop offset="1" stopColor="#ff3d6e" stopOpacity="0" /></linearGradient>
        </defs>
        <g fill="none" stroke="currentColor" strokeWidth="1.5"><ellipse cx="150" cy="140" rx="138" ry="104" opacity=".28" /><ellipse cx="150" cy="140" rx="92" ry="66" strokeDasharray="3 8" opacity=".45" /></g>
        <g transform="translate(138 92) rotate(14 12 50) scale(2.1 1.75)">
          <path className={styles.flame} d="M1.6 50C2.6 62 4.6 72 6 84 7.4 72 9.4 62 10.4 50z" fill="url(#fo-flame)" />
          <path d="M6 0C9.6 4.2 11 10 11 16.5V40l3.2 6.6V51H-2.2v-4.4L1 40V16.5C1 10 2.4 4.2 6 0z" fill="url(#fo-body)" />
          <ellipse cx="6" cy="19" rx="2.7" ry="3.2" fill="#17103d" stroke="#fff" strokeWidth="1.1" /><path d="M1 30.5h10v2.6H1z" fill="#fff" fillOpacity=".55" />
        </g>
      </svg>
      {founders.map((f, i) => {
        const [x, y, size] = SEATS[i];
        return (
          <Link key={f.username} href={`/u/${f.username}`} title={f.name} aria-label={f.name} className={styles.seat} style={{ left: `${x}%`, top: `${y}%`, width: `${size / 3}%`, animationDelay: `${-i * 1.3}s` }}>
            <MakerAvatar name={f.name} src={f.avatar} size={size} />
          </Link>
        );
      })}
    </div>
  );
}
