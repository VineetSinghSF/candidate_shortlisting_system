import { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function JobMatch() {
  const [form, setForm] = useState({
    requiredSkills: "",
    minExperience: "",
    preferredSkills: "",
  });
  const [results, setResults] = useState([]);
  const [aiResponse, setAiResponse] = useState("");
  const [aiCount, setAiCount] = useState(0);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [savedIds, setSavedIds] = useState(new Set());

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3500);
  };

  const getPayload = () => ({
    requiredSkills: form.requiredSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    minExperience: Number(form.minExperience) || 0,
    preferredSkills: form.preferredSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const handleBasicMatch = async (e) => {
    e.preventDefault();
    setLoadingMatch(true);
    setResults([]);
    try {
      const res = await axios.post(`${API}/match`, getPayload());
      setResults(res.data);
      setActiveTab("basic");
      if (res.data.length === 0)
        showMsg("No matching candidates found", "error");
    } catch {
      showMsg("Matching failed. Try again.", "error");
    }
    setLoadingMatch(false);
  };

  const handleAIMatch = async () => {
    if (!form.requiredSkills)
      return showMsg("Enter required skills first", "error");
    setLoadingAI(true);
    setAiResponse("");
    try {
      const res = await axios.post(`${API}/ai/shortlist`, getPayload());
      setAiResponse(res.data.aiResponse);
      setAiCount(res.data.totalCandidatesAnalyzed);
      setActiveTab("ai");
    } catch (err) {
      showMsg(err.response?.data?.message || "AI service failed", "error");
    }
    setLoadingAI(false);
  };

  const handleToggleSave = async (id) => {
    try {
      await axios.put(`${API}/candidates/${id}/save`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          showMsg("Removed from saved", "success");
        } else {
          next.add(id);
          showMsg("Candidate saved ⭐", "success");
        }
        return next;
      });
    } catch {
      showMsg("Failed to save candidate", "error");
    }
  };

  const matchColor = (score) => {
    if (score >= 70)
      return { color: "#22c55e", bg: "rgba(34,197,94,0.1)", label: "High" };
    if (score >= 40)
      return {
        color: "#f97316",
        bg: "rgba(249,115,22,0.1)",
        label: "Medium",
      };
    return { color: "#ef4444", bg: "rgba(239,68,68,0.1)", label: "Low" };
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>🎯 Job Matching Engine</h1>
        <p>Find the best candidates using skill matching and AI analysis</p>
      </div>

      {/* Job Requirement Form */}
      <div className="card match-form-card">
        <h2>📋 Enter Job Requirements</h2>
        <form onSubmit={handleBasicMatch} className="main-form">
          <div className="form-row">
            <div className="form-group">
              <label>
                Required Skills{" "}
                <span className="hint">(comma separated)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. React, Node.js, MongoDB"
                value={form.requiredSkills}
                onChange={(e) =>
                  setForm({ ...form, requiredSkills: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Minimum Experience (years)</label>
              <input
                type="number"
                placeholder="e.g. 1"
                min="0"
                value={form.minExperience}
                onChange={(e) =>
                  setForm({ ...form, minExperience: e.target.value })
                }
              />
            </div>
          </div>
          <div className="form-group">
            <label>
              Preferred Skills{" "}
              <span className="hint">(optional, comma separated)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. AWS, Docker, TypeScript"
              value={form.preferredSkills}
              onChange={(e) =>
                setForm({ ...form, preferredSkills: e.target.value })
              }
            />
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

          <div className="match-actions">
            <button type="submit" className="btn-primary" disabled={loadingMatch}>
              {loadingMatch ? "⏳ Matching..." : "🔍 Basic Match"}
            </button>
            <button
              type="button"
              className="btn-ai"
              onClick={handleAIMatch}
              disabled={loadingAI}
            >
              {loadingAI ? "⏳ AI Analyzing..." : "🤖 AI Shortlist"}
            </button>
          </div>
        </form>
      </div>

      {/* Results Tabs */}
      {(results.length > 0 || aiResponse) && (
        <div className="tabs">
          <button
            className={`tab ${activeTab === "basic" ? "active" : ""}`}
            onClick={() => setActiveTab("basic")}
          >
            🔍 Basic Results {results.length > 0 && `(${results.length})`}
          </button>
          <button
            className={`tab ${activeTab === "ai" ? "active" : ""}`}
            onClick={() => setActiveTab("ai")}
          >
            🤖 AI Analysis
          </button>
        </div>
      )}

      {/* Basic Match Results */}
      {activeTab === "basic" && results.length > 0 && (
        <div className="results-section">
          <h2 className="section-title">
            📊 Shortlisted Candidates ({results.length})
          </h2>
          <div className="results-list">
            {results.map((c, index) => {
              const { color, bg, label } = matchColor(c.matchScore);
              const isSaved = savedIds.has(c._id);
              return (
                <div
                  className="result-card"
                  key={c._id}
                  style={{ borderLeftColor: color }}
                >
                  <div className="result-top">
                    <div
                      className="result-rank"
                      style={{ background: color }}
                    >
                      #{index + 1}
                    </div>
                    <div className="result-info">
                      <h3>{c.name}</h3>
                      <p>
                        ✉️ {c.email} &nbsp;|&nbsp; 💼 {c.experience} yrs exp
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {/* Save Button in result card */}
                      <button
                        className={`btn-save-sm ${isSaved ? "saved" : ""}`}
                        onClick={() => handleToggleSave(c._id)}
                      >
                        {isSaved ? "⭐ Saved" : "☆ Save"}
                      </button>
                      <div
                        className="score-circle"
                        style={{ background: bg, borderColor: color }}
                      >
                        <span style={{ color }}>{c.matchScore}%</span>
                        <small style={{ color }}>Match</small>
                      </div>
                    </div>
                  </div>

                  {/* Score Bar */}
                  <div className="score-bar-container">
                    <div className="score-bar-track">
                      <div
                        className="score-bar-fill"
                        style={{
                          width: `${c.matchScore}%`,
                          background: color,
                        }}
                      />
                    </div>
                    <span
                      className="match-level"
                      style={{ color, background: bg }}
                    >
                      {label} Match
                    </span>
                  </div>

                  <div className="matched-section">
                    <div>
                      <p className="match-label">✅ Required Skills Matched:</p>
                      <div className="skill-tags">
                        {c.matchedSkills.length > 0 ? (
                          c.matchedSkills.map((s, i) => (
                            <span key={i} className="skill-tag matched">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="no-match">None matched</span>
                        )}
                      </div>
                    </div>
                    {c.preferredMatched?.length > 0 && (
                      <div>
                        <p className="match-label">
                          ⭐ Preferred Skills Matched:
                        </p>
                        <div className="skill-tags">
                          {c.preferredMatched.map((s, i) => (
                            <span key={i} className="skill-tag preferred">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="all-skills">
                    <p className="match-label">🛠️ All Skills:</p>
                    <div className="skill-tags">
                      {c.skills.map((s, i) => (
                        <span key={i} className="skill-tag">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Results */}
      {activeTab === "ai" && aiResponse && (
        <div className="ai-result-card">
          <div className="ai-header">
            <span className="ai-icon">🤖</span>
            <div>
              <h2>AI Recommendation</h2>
              <p>
                Analyzed {aiCount} candidate{aiCount !== 1 ? "s" : ""} using
                OpenRouter AI
              </p>
            </div>
          </div>
          <div className="ai-response">
            {aiResponse.split("\n").map((line, i) => (
              <p
                key={i}
                className={
                  line.startsWith("#") || /^\d+\./.test(line)
                    ? "ai-heading"
                    : ""
                }
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {loadingAI && (
        <div className="ai-loading">
          <div className="ai-spinner" />
          <p>
            🤖 AI is analyzing all candidates... This may take a few seconds
          </p>
        </div>
      )}
    </div>
  );
}