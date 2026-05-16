import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const { pathname } = useLocation();

  const links = [
    { to: "/", label: "🏠 Home" },
    { to: "/add", label: "➕ Add Candidate" },
    { to: "/candidates", label: "👥 Candidates" },
    { to: "/match", label: "🎯 Job Match" },
    { to: "/saved", label: "⭐ Saved" },
  ];

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">🤖</span>
        <span>AI Shortlisting System</span>
      </div>
      <div className="nav-links">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`nav-link ${pathname === l.to ? "active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}