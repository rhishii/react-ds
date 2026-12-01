import { useNavigate } from "react-router-dom";
import "./logoutButton.css";

function LogoutButton({ floating = false }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <button
      type="button"
      className={`logout-btn ${floating ? "logout-btn-floating" : ""}`}
      onClick={handleLogout}
      aria-label="Log Out"
    >
      Log Out
    </button>
  );
}

export default LogoutButton;
