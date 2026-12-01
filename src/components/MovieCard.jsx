import "./moviecard.css";

function MovieCard({
  movies = [],
  Mtitle = "trending",
  myList = [],
  onToggleWatchlist,
  onSelectMovie,
  emptyMessage = "No titles match your current view.",
}) {
  return (
    <div className="movies">
      <h1>{Mtitle}</h1>
      {movies.length === 0 ? (
        <p className="movies-empty">{emptyMessage}</p>
      ) : (
        <div className="list">
          {movies.map((item) => {
            const itemId = item._id || item.id;
            const isSaved = myList.some(
              (saved) => (saved._id || saved.id) === itemId
            );

            return (
              <div key={itemId} className="movie-card-item">
                <img
                  src={item.poster}
                  alt={item.name || "Movie poster"}
                  onClick={() => onSelectMovie && onSelectMovie(item)}
                />
                {onToggleWatchlist && (
                  <button
                    type="button"
                    className={`watchlist-btn ${isSaved ? "saved" : ""}`}
                    title={isSaved ? "Remove from My List" : "Add to My List"}
                    aria-label={
                      isSaved ? "Remove from My List" : "Add to My List"
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatchlist(item);
                    }}
                  >
                    {isSaved ? "✓" : "+"}
                  </button>
                )}
                {item.name && (
                  <div className="movie-card-caption">
                    <span>{item.name}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MovieCard;
