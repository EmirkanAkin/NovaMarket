/** Unsplash görselini gereken genişlikte ister; başka adresleri olduğu gibi bırakır. */
export function imageUrl(url, width) {
  if (!url) return "/placeholder.svg";
  if (!url.startsWith("https://images.unsplash.com/")) return url;
  const sized = new URL(url);
  sized.searchParams.set("w", String(width));
  sized.searchParams.set("q", "70");
  return sized.href;
}
