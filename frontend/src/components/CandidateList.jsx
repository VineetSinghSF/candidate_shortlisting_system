import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function CandidateList() {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const fetchCandidates = async (q = "") => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${API}/candidates${q ? `?search=${q}` : ""}`
      );
      setCandidates(res.data);
    } catch {
      showMsg("Failed to fetch candidates", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this candidate?")) return;
    try {
      await axios.delete(`${API}/candidates/${id}`);
      showMsg("Candidate deleted", "success");
      fetchCandidates(search);
    } catch {
      showMsg("Delete failed", "error");
    }
  };

  const handleToggleSave = async (id, currentSaved) => {
    try {
      await axios.put(`${API}/candidates/${id}/save`);
      showMsg(currentSaved ? "Removed from saved" : "Candidate saved ⭐", "success");
      fetchCandidates(search);
    } catch {
      showMsg("Failed to update save status", "error");
    }
  };

  const expColor = (exp) => {
    if (exp >= 5) return "#22c55e";
    if (exp >= 2) return "#f97316";
    return "#6c63ff";
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>👥 All Candidates</h1>
        <p>
          {candidates.length} candidate{candidates.length !== 1 ? "s" : ""} in
          database
        </p>
      </div>

      {msg.text && (
        <div
          className={`alert ${
            msg.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Search */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search by name or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchCandidates(search)}
        />
        <button className="btn-search" onClick={() => fetchCandidates(search)}>
          Search
        </button>
        <button
          className="btn-reset"
          onClick={() => {
            setSearch("");
            fetchCandidates();
          }}
        >
          Reset
        </button>
      </div>

      {loading ? (
        <div className="loader">Loading candidates...</div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <p>No candidates found. Add some!</p>
        </div>
      ) : (
        <div className="candidate-grid">
          {candidates.map((c) => (
            <div className="candidate-card" key={c._id}>
              <div className="candidate-top">
                <div className="avatar">{c.name.charAt(0).toUpperCase()}</div>
                <div>
                  <h3 className="candidate-name">{c.name}</h3>
                  <p className="candidate-email">✉️ {c.email}</p>
                </div>
                {/* Save Button Top Right */}
                <button
                  className={`btn-save-icon ${c.saved ? "saved" : ""}`}
                  onClick={() => handleToggleSave(c._id, c.saved)}
                  title={c.saved ? "Remove from saved" : "Save candidate"}
                >
                  {c.saved ? "⭐" : "☆"}
                </button>
              </div>

              <div
                className="exp-badge"
                style={{
                  borderColor: expColor(c.experience),
                  color: expColor(c.experience),
                }}
              >
                💼 {c.experience} yr{c.experience !== 1 ? "s" : ""} experience
              </div>

              {c.bio && <p className="candidate-bio">{c.bio}</p>}

              <div className="skill-tags">
                {c.skills.map((s, i) => (
                  <span className="skill-tag" key={i}>
                    {s}
                  </span>
                ))}
              </div>

              <div className="card-footer">
                <span className="date-added">
                  📅{" "}
                  {new Date(c.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className={`btn-save-sm ${c.saved ? "saved" : ""}`}
                    onClick={() => handleToggleSave(c._id, c.saved)}
                  >
                    {c.saved ? "⭐ Saved" : "☆ Save"}
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(c._id)}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}