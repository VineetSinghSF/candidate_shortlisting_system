import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function SavedCandidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3000);
  };

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/candidates/saved`);
      setCandidates(res.data);
    } catch {
      showMsg("Failed to fetch saved candidates", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const handleUnsave = async (id) => {
    try {
      await axios.put(`${API}/candidates/${id}/save`);
      showMsg("Removed from saved", "success");
      fetchSaved();
    } catch {
      showMsg("Failed to unsave", "error");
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
        <h1>⭐ Saved Candidates</h1>
        <p>
          {candidates.length} saved candidate
          {candidates.length !== 1 ? "s" : ""}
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

      {loading ? (
        <div className="loader">Loading saved candidates...</div>
      ) : candidates.length === 0 ? (
        <div className="empty-state">
          <span>⭐</span>
          <p>No saved candidates yet.</p>
          <p style={{ fontSize: "0.85rem", marginTop: "8px" }}>
            Go to Candidates or Job Match and click ☆ Save to bookmark them here.
          </p>
        </div>
      ) : (
        <div className="candidate-grid">
          {candidates.map((c) => (
            <div className="candidate-card saved-glow" key={c._id}>
              <div className="candidate-top">
                <div className="avatar">{c.name.charAt(0).toUpperCase()}</div>
                <div>
                  <h3 className="candidate-name">{c.name}</h3>
                  <p className="candidate-email">✉️ {c.email}</p>
                </div>
                <span className="saved-star">⭐</span>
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
                <button
                  className="btn-unsave"
                  onClick={() => handleUnsave(c._id)}
                >
                  ✕ Unsave
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}