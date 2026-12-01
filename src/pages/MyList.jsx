import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CatalogPageShell from "../components/CatalogPageShell";
import MediaGridCard from "../components/MediaGridCard";
import TrailerModal from "../components/TrailerModal";
import { useCatalogActions } from "../hooks/useCatalogActions";
import { getMediaId } from "../utils/watchlist";

const FILTER_TABS = [
  { key: "all", label: "All Saved" },
  { key: "movie", label: "Movies" },
  { key: "tv", label: "TV Series" },
];

function MyList() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("all");

  const {
    myList,
    isInMyList,
    handleToggleWatchlist,
    handleMoreInfo,
    handlePlay,
    trailerModal,
    closeTrailerModal,
  } = useCatalogActions();

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return myList;
    return myList.filter((item) => item.type === activeFilter);
  }, [activeFilter, myList]);

  const counts = useMemo(
    () => ({
      all: myList.length,
      movie: myList.filter((item) => item.type !== "tv").length,
      tv: myList.filter((item) => item.type === "tv").length,
    }),
    [myList]
  );

  return (
    <CatalogPageShell activeNav="mylist" myListCount={myList.length}>
      <div className="catalog-header-bar">
        <div>
          <h1 className="catalog-page-title">My List</h1>
          <p className="catalog-page-subtitle">
            All movies and TV series saved to your personal watchlist.
          </p>
        </div>

        <div className="catalog-tabs" role="tablist" aria-label="Filter My List">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.key}
              className={`catalog-tab-btn ${
                activeFilter === tab.key ? "active" : ""
              }`}
              onClick={() => setActiveFilter(tab.key)}
            >
              {tab.label}
              <span className="catalog-tab-count">{counts[tab.key]}</span>
            </button>
          ))}
        </div>
      </div>

      {myList.length === 0 ? (
        <div className="catalog-status-box">
          <h2 className="catalog-error-title">My List</h2>
          <p className="catalog-status-text">
            Your list is empty. Add movies and series to your list.
          </p>
          <div className="catalog-error-actions">
            <button
              type="button"
              className="catalog-btn-primary"
              onClick={() => navigate("/movies")}
            >
              Browse Movies
            </button>
            <button
              type="button"
              className="catalog-btn-secondary"
              onClick={() => navigate("/series")}
            >
              Browse TV Series
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="catalog-status-box">
          <p className="catalog-status-text">
            No saved {activeFilter === "tv" ? "TV series" : "movies"} in your list yet.
          </p>
        </div>
      ) : (
        <section className="catalog-section">
          <div className="media-grid">
            {filteredItems.map((item) => (
              <MediaGridCard
                key={getMediaId(item)}
                item={item}
                isSaved={isInMyList(item)}
                onPlay={(target) => handlePlay(target, myList)}
                onMoreInfo={(target) => handleMoreInfo(target, myList)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>
        </section>
      )}

      <TrailerModal
        isOpen={trailerModal.isOpen}
        movie={trailerModal.movie}
        youtubeKey={trailerModal.youtubeKey}
        isLoading={trailerModal.isLoading}
        error={trailerModal.error}
        onClose={closeTrailerModal}
        onOpenDetails={(target) => handleMoreInfo(target, myList)}
      />
    </CatalogPageShell>
  );
}

export default MyList;
