import Link from "next/link";
import { Icon } from "@/components/icon";
import styles from "./alternatives.module.css";

export function LaunchYours({ name }: { name?: string }) {
  return (
    <aside className={styles.launch}>
      <Icon name="rocket" size={22} />
      <div>
        <h2>{name ? `Built an alternative to ${name}?` : "Built an open source alternative?"}</h2>
        <p>Launch it on Launchevo and let people find it.</p>
      </div>
      <Link href="/submit" className="btn btn-primary btn-sm">Launch it</Link>
    </aside>
  );
}
