import axios from "axios";

export const MOVIES_API_URL = "http://localhost:3000/movies";
export const GAMES_API_URL = "http://localhost:3000/games";

const TV_KEYWORDS = [
  "series",
  "tv",
  "show",
  "season",
  "episode",
  "anthology",
  "sitcom",
];

function inferMediaType(item) {
  if (item.type === "movie" || item.type === "tv") {
    return item.type;
  }
  const text = `${item.genre || ""} ${item.name || ""} ${item.desc || ""}`.toLowerCase();
  return TV_KEYWORDS.some((kw) => text.includes(kw)) ? "tv" : "movie";
}

export function parseNumericRating(rawRating) {
  if (typeof rawRating === "number") return rawRating;
  const match = String(rawRating || "").match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

function cleanMediaUrl(value) {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed || lower === "nil" || lower === "null" || lower === "none" || lower === "n/a") {
    return "";
  }
  return trimmed;
}

export function formatMongoMediaItem(item, index = 0) {
  const type = inferMediaType(item);
  const rawRating = item.rating || "N/A";
  const ratingValue = String(rawRating).replace(/rating\s*:\s*/i, "").trim();
  const releaseDate = item.releaseDate || item.year || item.releaseYear || "N/A";
  const poster = cleanMediaUrl(item.poster) || cleanMediaUrl(item.cover);
  const cover = cleanMediaUrl(item.cover) || poster;

  return {
    ...item,
    id: item._id || item.id || `mongo-${index}`,
    name: item.name || "Untitled",
    desc: item.desc || "No description available.",
    overview: item.desc || "No description available.",
    genre: item.genre || (type === "tv" ? "TV Series" : "Movie"),
    cast: item.cast || "Cast unavailable",
    rating: rawRating,
    ratingValue,
    releaseDate,
    year: releaseDate !== "N/A" ? String(releaseDate).slice(0, 4) : "N/A",
    poster,
    cover,
    type,
  };
}

export async function fetchMongoCatalog() {
  const response = await axios.get(MOVIES_API_URL);
  const items = Array.isArray(response.data) ? response.data : [];
  return items.map(formatMongoMediaItem);
}

export async function fetchMongoGames() {
  const response = await axios.get(GAMES_API_URL);
  const items = Array.isArray(response.data) ? response.data : [];
  return items.map((item, index) => ({
    ...item,
    id: item._id || item.id || `game-${index}`,
    name: item.name || "Untitled Game",
    genre: item.genre || "Arcade",
    rating: item.rating || "N/A",
    year: item.year || "2026",
    desc: item.desc || "Playable mini-game in Netflix Arcade.",
    poster: cleanMediaUrl(item.poster) || cleanMediaUrl(item.cover),
    cover: cleanMediaUrl(item.cover) || cleanMediaUrl(item.poster),
    gameKey: item.gameKey || "trivia",
    badge: item.badge || item.genre || "Game",
  }));
}
