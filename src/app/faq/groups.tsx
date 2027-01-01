import Link from "next/link";
import type { ReactNode } from "react";

type QA = { q: string; a: ReactNode; text: string };
const qa = (q: string, a: ReactNode, text: string): QA => ({ q, a, text });

/** `a` is what the page shows; `text` is the same answer for schema and llms-full.txt. */
export const FAQ_GROUPS: { title: string; items: QA[] }[] = [
  {
    title: "Launching",
    items: [
      qa("Is it free to launch?", <>Yes. Anyone can <Link href="/submit">submit a product</Link> for free. Free and paid launches share the same weekly board.</>, "Yes. Anyone can submit a product for free. Free and paid launches share the same weekly board."),
      qa("How does the weekly board work?", <>Each board runs Monday to Sunday (UTC). Products collect upvotes and reviews through the week, and the best rise to the top. See <Link href="/week">this week&apos;s board</Link>.</>, "Each board runs Monday to Sunday (UTC). Products collect upvotes and reviews through the week, and the best rise to the top."),
      qa("When should I launch?", <>Early in the week gives your product more days to collect upvotes. Our <Link href="/tools">free tools</Link> include a launch-time converter and a launch checklist.</>, "Early in the week gives your product more days to collect upvotes."),
      qa("Can I edit or remove my product?", <>Yes, any time from your <Link href="/dashboard">dashboard</Link>.</>, "Yes, any time from your dashboard."),
    ],
  },
  {
    title: "Pricing and payments",
    items: [
      qa("What do paid options include?", <>Premium listings and ads give your product extra visibility, and they are always labelled. Current prices are on the <Link href="/pricing">pricing page</Link>.</>, "Premium listings and ads give your product extra visibility, and they are always labelled. Current prices are on the pricing page."),
      qa("How do I pay?", <>Payments are one-time and processed securely by Razorpay. We never see or store your card details. Receipts are in <Link href="/dashboard/billing">Billing</Link>.</>, "Payments are one-time and processed securely by Razorpay. We never see or store your card details."),
      qa("Can I get a refund?", <>Yes, in the cases our <Link href="/refund-policy">refund policy</Link> lists, such as an ad week that has not started or a listing we did not approve. Approved refunds are processed within 5 to 10 business days.</>, "Yes, in the cases our refund policy lists, such as an ad week that has not started or a listing we did not approve. Approved refunds are processed within 5 to 10 business days."),
    ],
  },
  {
    title: "Growth",
    items: [
      qa("What is the done-for-you directory submission?", <>We submit your product to startup directories for you and track every listing. You see exactly which directories your package covers and can remove any of them before paying. <Link href="/directories/autosubmit">See packages</Link>.</>, "We submit your product to startup directories for you and track every listing."),
      qa("What is the Launchevo badge?", <>An embeddable &ldquo;Featured on Launchevo&rdquo; badge with your live upvote count. Find its code on your product page in the dashboard.</>, "An embeddable Featured on Launchevo badge with your live upvote count."),
      qa("Do you help with fundraising?", <>We keep a free list of <Link href="/investors">investors who back first-time founders</Link>, with check sizes, focus and who to contact.</>, "We keep a free list of investors who back first-time founders."),
    ],
  },
  {
    title: "Account",
    items: [
      qa("How do I sign in?", <>With email and password, Google or GitHub. <Link href="/login">Log in</Link> or create an account.</>, "With email and password, Google or GitHub."),
      qa("How do I delete my account or data?", <>Delete it yourself in <Link href="/settings">Settings</Link>, or write to us from the <Link href="/contact">contact page</Link> and we will do it. See our <Link href="/privacy">privacy policy</Link>.</>, "Delete it yourself in Settings, or write to us from the contact page and we will do it."),
    ],
  },
];
