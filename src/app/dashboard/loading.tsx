import { RocketLoader } from "@/components/rocket-loader";

/** Shown inside the member shell (sidebar stays) while the next dashboard page renders. */
export default function Loading() {
  return <RocketLoader label="Loading" />;
}
