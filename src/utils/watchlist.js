export const WATCHLIST_STORAGE_KEY = "netflix_clone_watchlist";

export function getMediaId(item) {
  return item?._id || item?.id || "";
}

export function deduplicateMediaList(items = []) {
  const seen = new Set();
  const result = [];

  for (const item of items) {
    const id = getMediaId(item);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push(item);
  }

  return result;
}

export function loadWatchlist() {
  try {
    const raw = localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? deduplicateMediaList(parsed) : [];
  } catch {
    return [];
  }
}

export function saveWatchlist(items) {
  try {
    localStorage.setItem(
      WATCHLIST_STORAGE_KEY,
      JSON.stringify(deduplicateMediaList(items))
    );
  } catch (error) {
    console.error("Failed to save watchlist:", error);
  }
}

export function toggleWatchlistItem(list, item) {
  const targetId = getMediaId(item);
  if (!targetId) return list;

  const exists = list.some((saved) => getMediaId(saved) === targetId);
  if (exists) {
    return list.filter((saved) => getMediaId(saved) !== targetId);
  }
  return deduplicateMediaList([...list, item]);
}
