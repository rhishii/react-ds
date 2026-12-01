function getYoutubeEmbedUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (match) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
  }
  if (trimmed.includes("youtube.com/embed/")) {
    return trimmed;
  }
  return null;
}

function TrailerModal({ isOpen, movie, onClose, onOpenDetails }) {
  if (!isOpen) return null;

  const embedUrl = getYoutubeEmbedUrl(movie?.video);
  const directVideoSrc = !embedUrl ? movie?.video : null;

  return (
    <div
      className="catalog-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${movie?.name || "Title"} player`}
      onClick={onClose}
    >
      <div
        className="catalog-modal-box"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="catalog-modal-header">
          <h3 className="catalog-modal-title">{movie?.name || "Player"}</h3>
          <button
            type="button"
            className="catalog-modal-close"
            onClick={onClose}
            aria-label="Close player"
          >
            ✕
          </button>
        </div>

        {embedUrl ? (
          <div className="catalog-video-wrap">
            <iframe
              className="catalog-video-frame"
              src={embedUrl}
              title={`${movie?.name} Video`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : directVideoSrc ? (
          <div className="catalog-video-wrap">
            <video
              className="catalog-video-frame"
              src={directVideoSrc}
              controls
              autoPlay
            />
          </div>
        ) : (
          <div className="catalog-modal-status">
            <p>No video URL available for this title.</p>
            {onOpenDetails && movie && (
              <button
                type="button"
                className="catalog-btn-primary"
                onClick={() => {
                  onClose();
                  onOpenDetails(movie);
                }}
              >
                Open Full Details
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TrailerModal;
