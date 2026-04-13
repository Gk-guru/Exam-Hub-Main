import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  function handleLogout() {
    localStorage.removeItem("user");
    navigate("/login");
  }

  if (!user) return null;

  return (
    <div className="navbar">
      <h2>Assessment Hub</h2>
      <div className="navbar-right">
        <span>{user.name} ({user.role})</span>
        <button className="btn-logout" onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Navbar;
