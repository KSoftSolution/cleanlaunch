import { socialsOf, type SocialLinks } from "@/lib/socials";
import { AstroAvatar } from "./astro-avatar";
import { Icon } from "./icon";

/** Profile photo, or the member's own astronaut when there's none. */
export function MakerAvatar({ name, src, size = 40 }: { name: string | null | undefined; src?: string | null; size?: number }) {
  const style = { width: size, height: size, borderRadius: "50%", flexShrink: 0 } as const;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from any OAuth host
    return <img src={src} alt={name ? `${name}` : "Maker"} width={size} height={size} loading="lazy" referrerPolicy="no-referrer" style={{ ...style, objectFit: "cover" }} />;
  }
  return <AstroAvatar name={name} size={size} />;
}

/** Website + social links of a maker: pills with the network's logo and name, or just the logos where space is short. */
export function MakerLinks({ p, className, compact }: { p: SocialLinks; className?: string; compact?: string }) {
  const links = socialsOf(p);
  if (links.length === 0) return null;
  return (
    <span className={className}>
      {links.map((l) => {
        const text = l.key === "website" ? l.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "") : l.label;
        return (
          <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer nofollow ugc" {...(compact ? { title: text, "aria-label": `${compact} on ${l.label}` } : { className: "chip with-icon" })}>
            <Icon name={l.icon} size={compact ? 16 : 14} />{!compact && text}
          </a>
        );
      })}
    </span>
  );
}
