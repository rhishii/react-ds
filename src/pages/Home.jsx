import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import searchIcon from "../assets/magnifying-glass.svg";
import LogoutButton from "../components/LogoutButton";
import MovieCard from "../components/MovieCard";
import Sidebar from "../components/Sidebar";
import { fetchMongoCatalog } from "../services/moviesApi";
import {
  loadWatchlist,
  saveWatchlist,
  toggleWatchlistItem,
} from "../utils/watchlist";
import "./home.css";

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [activeNav, setActiveNav] = useState(
    () => location.state?.activeNav || "home"
  );
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [myList, setMyList] = useState(loadWatchlist);

  const searchInputRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;

    fetchMongoCatalog()
      .then((items) => {
        if (isCancelled) return;
        setCatalog(items);
        setApiError("");
      })
      .catch((error) => {
        if (isCancelled) return;
        setCatalog([]);
        setApiError(
          error.response?.data?.message ||
            "Unable to load movies from MongoDB backend (http://localhost:3000/movies)."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    saveWatchlist(myList);
  }, [myList]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleHomeClick = () => {
    setActiveNav("home");
    setSearchQuery("");
    setIsSearchOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchToggle = () => {
    setIsSearchOpen((prev) => {
      const next = !prev;
      if (!next) {
        setSearchQuery("");
      }
      return next;
    });
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setIsSearchOpen(false);
  };

  const handleToggleWatchlist = (item) => {
    setMyList((prev) => toggleWatchlistItem(prev, item));
  };

  const handleOpenMovie = (item) => {
    navigate("/movie", { state: { movie: item, catalog } });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const allMovies = useMemo(
    () => catalog.filter((item) => item.type === "movie"),
    [catalog]
  );
  const allSeries = useMemo(
    () => catalog.filter((item) => item.type === "tv"),
    [catalog]
  );

  const searchResults = useMemo(() => {
    const source =
      activeNav === "movie"
        ? allMovies
        : activeNav === "tv"
        ? allSeries
        : activeNav === "mylist"
        ? myList
        : catalog;
    if (!normalizedQuery) return source;
    return source.filter(
      (item) =>
        item.name?.toLowerCase().includes(normalizedQuery) ||
        item.genre?.toLowerCase().includes(normalizedQuery)
    );
  }, [activeNav, allMovies, allSeries, catalog, myList, normalizedQuery]);

  const heroData =
    activeNav === "tv"
      ? allSeries[0] || catalog[0] || null
      : activeNav === "movie"
      ? allMovies[0] || catalog[0] || null
      : catalog[0] || null;

  const showHero = Boolean(heroData) && activeNav !== "mylist" && !normalizedQuery;

  return (
    <div className="netflix">
      <Sidebar
        activeNav={activeNav}
        isSearchOpen={isSearchOpen}
        myListCount={myList.length}
        onSearchClick={handleSearchToggle}
        onHomeClick={handleHomeClick}
      />

      <div className="home-main">
        <LogoutButton floating />
        <div className={`search-bar-container ${isSearchOpen ? "open" : ""}`}>
          <div className="search-bar-inner">
            <img src={searchIcon} alt="" className="search-bar-icon" />
            <input
              ref={searchInputRef}
              type="text"
              className="search-input"
              placeholder="Search titles or genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="button"
              className="search-clear-btn"
              title="Close search"
              aria-label="Close search"
              onClick={handleClearSearch}
            >
              X
            </button>
            <button
              type="button"
              className="search-page-link-btn"
              onClick={() =>
                navigate("/search", { state: { query: searchQuery } })
              }
            >
              Search Page
            </button>
          </div>
        </div>

        {showHero && (
          <div
            className="hero"
            style={
              heroData.cover
                ? {
                    backgroundImage: `linear-gradient(to top right, rgba(0,0,0,0.95), rgba(0,0,0,0.2)), url(${heroData.cover})`,
                  }
                : undefined
            }
          >
            {heroData.titleImg ? (
              <img src={heroData.titleImg} alt={heroData.name} />
            ) : (
              <h1 className="hero-title-text">{heroData.name}</h1>
            )}
            <p>{heroData.rating}</p>
            <p>{heroData.genre}</p>
            <div className="hero-button">
              <button
                type="button"
                className="playbutton"
                onClick={() => handleOpenMovie(heroData)}
              >
                Play
              </button>
              <button
                type="button"
                className="trailerbutton"
                onClick={() => handleOpenMovie(heroData)}
              >
                Watch Trailer
              </button>
            </div>
          </div>
        )}

        <div className="feed-content">
          {isLoading ? (
            <p className="movies-empty">Loading movies from MongoDB...</p>
          ) : apiError ? (
            <p className="movies-empty">{apiError}</p>
          ) : normalizedQuery ? (
            <MovieCard
              Mtitle={`Search Results for "${searchQuery.trim()}"`}
              movies={searchResults}
              myList={myList}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectMovie={handleOpenMovie}
              emptyMessage={`No movies or shows matched "${searchQuery.trim()}".`}
            />
          ) : activeNav === "mylist" ? (
            <MovieCard
              Mtitle={`My List (${myList.length})`}
              movies={myList}
              myList={myList}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectMovie={handleOpenMovie}
              emptyMessage="Your list is empty. Add movies and series to your list."
            />
          ) : activeNav === "tv" ? (
            <MovieCard
              Mtitle="TV Shows & Web Series"
              movies={allSeries}
              myList={myList}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectMovie={handleOpenMovie}
              emptyMessage="No TV series found in MongoDB."
            />
          ) : activeNav === "movie" ? (
            <MovieCard
              Mtitle="Movies"
              movies={allMovies}
              myList={myList}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectMovie={handleOpenMovie}
              emptyMessage="No movies found in MongoDB."
            />
          ) : (
            <>
              <MovieCard
                Mtitle="trending"
                movies={catalog}
                myList={myList}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectMovie={handleOpenMovie}
                emptyMessage="No movies found in MongoDB."
              />
              <MovieCard
                Mtitle="Popular Movies"
                movies={allMovies}
                myList={myList}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectMovie={handleOpenMovie}
                emptyMessage="No movies found in MongoDB."
              />
              <MovieCard
                Mtitle="TV Shows & Series"
                movies={allSeries}
                myList={myList}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectMovie={handleOpenMovie}
                emptyMessage="No TV series found in MongoDB."
              />
              {myList.length > 0 && (
                <MovieCard
                  Mtitle="My List"
                  movies={myList}
                  myList={myList}
                  onToggleWatchlist={handleToggleWatchlist}
                  onSelectMovie={handleOpenMovie}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
