export function formatViewCount(viewCount: string): string {
  const count = Number.parseInt(viewCount.replace(/,/g, ""), 10);

  if (Number.isNaN(count)) {
    return viewCount;
  }

  if (count >= 1_000_000_000) {
    return `${(count / 1_000_000_000).toFixed(1)}B`;
  }
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  }
  return count.toString();
}
