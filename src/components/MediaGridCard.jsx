import fallbackPoster from "../assets/netflix-back.jpg";
import { getMediaId } from "../utils/watchlist";

function MediaGridCard({
  item,
  badgeText,
  isSaved = false,
  onPlay,
  onMoreInfo,
  onToggleWatchlist,
}) {
  const title = item.name || item.title || "Untitled";
  const dateLabel =
    item.releaseDate || item.firstAirDate || item.year || "TBA";
  const ratingLabel =
    item.ratingValue ||
    String(item.rating || "NR")
      .replace(/rating\s*:\s*/i, "")
      .replace(/IMDb\s*/i, "")
      .trim();
  const description =
    item.overview || item.desc || "No description available.";
  const mediaLabel = item.type === "tv" ? "Series" : "Movie";

  return (
    <article
      className="media-card"
      onClick={() => onMoreInfo(item)}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onMoreInfo(item);
        }
      }}
      data-media-id={getMediaId(item)}
    >
      <div className="media-poster-wrap">
        <img
          src={item.poster || item.cover || fallbackPoster}
          alt={title}
          className="media-poster-img"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = fallbackPoster;
          }}
        />

        <span className="media-type-badge">{badgeText || mediaLabel}</span>

        <button
          type="button"
          className={`media-watchlist-btn ${isSaved ? "saved" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onToggleWatchlist(item);
          }}
          aria-label={isSaved ? "Remove from My List" : "Add to My List"}
          title={isSaved ? "Remove from My List" : "Add to My List"}
        >
          {isSaved ? "✓" : "+"}
        </button>

        <div className="media-hover-overlay">
          <h3 className="media-hover-title">{title}</h3>
          <div className="media-hover-meta">
            <span className="media-rating-score">★ {ratingLabel}</span>
            <span>{dateLabel}</span>
          </div>
          <p className="media-hover-desc">{description}</p>
          <div className="media-hover-actions">
            <button
              type="button"
              className="media-card-play"
              onClick={(event) => {
                event.stopPropagation();
                onPlay(item);
              }}
            >
              ▶ Play
            </button>
            <button
              type="button"
              className="media-card-info"
              onClick={(event) => {
                event.stopPropagation();
                onMoreInfo(item);
              }}
            >
              More Info
            </button>
            <button
              type="button"
              className={`media-card-list ${isSaved ? "saved" : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                onToggleWatchlist(item);
              }}
              title={isSaved ? "Remove from My List" : "Add to My List"}
            >
              {isSaved ? "✓ Saved" : "+ My List"}
            </button>
          </div>
        </div>
      </div>

      <div className="media-card-body">
        <h3 className="media-card-title">{title}</h3>
        <div className="media-card-meta">
          <span className="media-rating-score">★ {ratingLabel}</span>
          <span className="media-card-date">{dateLabel}</span>
        </div>
        <p className="media-card-desc">{description}</p>
      </div>
    </article>
  );
}

export default MediaGridCard;
