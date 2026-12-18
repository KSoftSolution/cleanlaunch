"use client";

import { useState } from "react";
import styles from "./directories.module.css";

/** The directory's own favicon (proxied from our domain), over its flight-code tile. If the icon fails, the tile shows. */
export function DirIcon({ slug, code }: { slug: string; code: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.icon} aria-hidden="true">
      {failed ? (
        <span className={styles.iconCode}>{code}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- tiny same-origin favicon, already cached at the CDN; next/image adds nothing here
        <img src={`/api/directory-icon/${slug}`} alt="" width={20} height={20} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
