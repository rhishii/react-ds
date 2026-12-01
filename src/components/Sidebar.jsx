import { useNavigate } from "react-router-dom";
import searchIcon from "../assets/magnifying-glass.svg";
import homeIcon from "../assets/house.svg";
import movieIcon from "../assets/film-slate.svg";
import monitorIcon from "../assets/monitor.svg";
import plusIcon from "../assets/plus.svg";
import trendupIcon from "../assets/trend-up.svg";
import gamepadIcon from "../assets/gamepad.svg";
import "./sidebar.css";

function Sidebar({
  activeNav = "home",
  isSearchOpen = false,
  myListCount = 0,
  onSearchClick,
  onHomeClick,
  onMoviesClick,
  onTvClick,
  onMyListClick,
  onTrendingClick,
  onGamesClick,
}) {
  const navigate = useNavigate();

  return (
    <nav className="sidebar" aria-label="Main navigation">
      <button
        type="button"
        className={`sidebar-btn ${isSearchOpen ? "active" : ""}`}
        title="Search"
        aria-label="Search"
        onClick={onSearchClick || (() => navigate("/search"))}
      >
        <img src={searchIcon} alt="Search" />
      </button>

      <button
        type="button"
        className={`sidebar-btn ${
          activeNav === "home" && !isSearchOpen ? "active" : ""
        }`}
        title="Home"
        aria-label="Home"
        onClick={onHomeClick || (() => navigate("/home"))}
      >
        <img src={homeIcon} alt="Home" />
      </button>

      <button
        type="button"
        className={`sidebar-btn ${activeNav === "movie" ? "active" : ""}`}
        title="Movies"
        aria-label="Movies"
        onClick={onMoviesClick || (() => navigate("/movies"))}
      >
        <img src={movieIcon} alt="Movies" />
      </button>

      <button
        type="button"
        className={`sidebar-btn ${activeNav === "tv" ? "active" : ""}`}
        title="TV Series"
        aria-label="TV Series"
        onClick={onTvClick || (() => navigate("/series"))}
      >
        <img src={monitorIcon} alt="TV Series" />
      </button>

      <button
        type="button"
        className={`sidebar-btn ${activeNav === "mylist" ? "active" : ""}`}
        title="My List"
        aria-label="My List"
        onClick={onMyListClick || (() => navigate("/my-list"))}
      >
        <img src={plusIcon} alt="My List" />
        {myListCount > 0 && (
          <span className="watchlist-badge">{myListCount}</span>
        )}
      </button>

      <button
        type="button"
        className={`sidebar-btn ${activeNav === "trending" ? "active" : ""}`}
        title="Trending Movies"
        aria-label="Trending Movies"
        onClick={onTrendingClick || (() => navigate("/trending"))}
      >
        <img src={trendupIcon} alt="Trending" />
      </button>

      <button
        type="button"
        className={`sidebar-btn ${activeNav === "games" ? "active" : ""}`}
        title="Games"
        aria-label="Games"
        onClick={onGamesClick || (() => navigate("/games"))}
      >
        <img src={gamepadIcon} alt="Games" />
      </button>
    </nav>
  );
}

export default Sidebar;
