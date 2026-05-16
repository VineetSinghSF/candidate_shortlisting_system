import { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL;

export default function CandidateForm() {
  const [form, setForm] = useState({
    name: "", email: "", skills: "", experience: "", bio: "",
  });
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type) => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const skillsArray = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
      await axios.post(`${API}/candidates`, {
        ...form,
        skills: skillsArray,
        experience: Number(form.experience),
      });
      showMsg("Candidate added successfully! ✅", "success");
      setForm({ name: "", email: "", skills: "", experience: "", bio: "" });
    } catch (err) {
      showMsg(err.response?.data?.message || "Failed to add candidate", "error");
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>➕ Add New Candidate</h1>
        <p>Fill in the candidate details below</p>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="main-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="e.g. rahul@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Skills <span className="hint">(comma separated)</span></label>
              <input
                type="text"
                placeholder="e.g. React, Node.js, MongoDB"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Experience (years)</label>
              <input
                type="number"
                placeholder="e.g. 2"
                min="0"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Bio / Projects <span className="hint">(optional)</span></label>
            <textarea
              rows={4}
              placeholder="Brief description about the candidate, notable projects, achievements..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          {/* Skills Preview */}
          {form.skills && (
            <div className="skills-preview">
              <label>Skills Preview:</label>
              <div className="skill-tags">
                {form.skills.split(",").map((s, i) =>
                  s.trim() ? (
                    <span className="skill-tag" key={i}>{s.trim()}</span>
                  ) : null
                )}
              </div>
            </div>
          )}

          {msg.text && (
            <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>
              {msg.text}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Adding..." : "➕ Add Candidate"}
          </button>
        </form>
      </div>
    </div>
  );
}