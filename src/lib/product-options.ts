/** Choices shown in the product form and on product pages. No zod here: the browser loads this file. */
export const PRICING_MODELS = [
  { value: "free", label: "Free" },
  { value: "freemium", label: "Freemium" },
  { value: "trial", label: "Free trial" },
  { value: "paid", label: "Paid" },
  { value: "open_source", label: "Open source" },
] as const;
export const PLATFORMS = ["Web", "iOS", "Android", "macOS", "Windows", "Linux", "Chrome extension", "API"] as const;
