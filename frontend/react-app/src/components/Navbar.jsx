import "../styles.css";

function Navbar() {
  const logout = () => {
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="navbar">
      <span className="navbar-brand">Burnout Detection System</span>
      <div>
        <button className="nav-btn" onClick={() => window.location.href="/dashboard"}>
          Dashboard
        </button>
        <button className="nav-btn danger" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;