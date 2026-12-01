import { useNavigate } from "react-router-dom";
import LogoutButton from "./LogoutButton";
import Sidebar from "./Sidebar";
import "./mediaCatalog.css";

const NAV_ITEMS = [
  { key: "home", label: "Home", path: "/home" },
  { key: "movie", label: "Movies", path: "/movies" },
  { key: "tv", label: "Series", path: "/series" },
  { key: "mylist", label: "My List", path: "/my-list" },
  { key: "trending", label: "Trending", path: "/trending" },
  { key: "games", label: "Games", path: "/games" },
  { key: "search", label: "Search", path: "/search" },
];

function CatalogPageShell({ activeNav, myListCount = 0, children }) {
  const navigate = useNavigate();

  return (
    <div className="catalog-page">
      <Sidebar activeNav={activeNav} myListCount={myListCount} />

      <div className="catalog-main">
        <header className="catalog-navbar">
          <div className="catalog-navbar-inner">
            <button
              type="button"
              className="catalog-brand"
              onClick={() => navigate("/home")}
            >
              NETFLIX
            </button>

            {/* <nav className="catalog-nav-links" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`catalog-nav-link ${
                    activeNav === item.key ? "active" : ""
                  }`}
                  onClick={() => navigate(item.path)}
                >
                  {item.label}
                  {item.key === "mylist" && myListCount > 0 && (
                    <span className="catalog-nav-badge">{myListCount}</span>
                  )}
                </button>
              ))}
            </nav> */}

            <LogoutButton />
          </div>
        </header>

        <main className="catalog-content">{children}</main>
      </div>
    </div>
  );
}

export default CatalogPageShell;
