import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";

const API = import.meta.env.VITE_API_URL;

export default function Home() {
  const [stats, setStats] = useState({ total: 0, avgExp: 0, topSkills: [] });

  useEffect(() => {
    axios.get(`${API}/candidates`).then((res) => {
      const candidates = res.data;
      const total = candidates.length;
      const avgExp =
        total > 0
          ? (candidates.reduce((sum, c) => sum + c.experience, 0) / total).toFixed(1)
          : 0;

      // Count skill frequency
      const skillCount = {};
      candidates.forEach((c) =>
        c.skills.forEach((s) => {
          skillCount[s] = (skillCount[s] || 0) + 1;
        })
      );
      const topSkills = Object.entries(skillCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([skill, count]) => ({ skill, count }));

      setStats({ total, avgExp, topSkills });
    });
  }, []);

  return (
    <div className="page">
      <div className="hero">
        <h1 className="hero-title">
          AI-Powered <span className="gradient-text">Candidate Shortlisting</span>
        </h1>
        <p className="hero-sub">
          Intelligently match candidates to job requirements using skill analysis and OpenRouter AI
        </p>
        <div className="hero-btns">
          <Link to="/add" className="btn-primary">➕ Add Candidate</Link>
          <Link to="/match" className="btn-outline">🎯 Start Matching</Link>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-num gradient-text">{stats.total}</span>
          <span className="stat-label">Total Candidates</span>
        </div>
        <div className="stat-card">
          <span className="stat-num gradient-text">{stats.avgExp}</span>
          <span className="stat-label">Avg Experience (yrs)</span>
        </div>
        <div className="stat-card">
          <span className="stat-num gradient-text">{stats.topSkills.length}</span>
          <span className="stat-label">Unique Skills</span>
        </div>
      </div>

      {/* Radar Chart */}
      {stats.topSkills.length > 0 && (
        <div className="card chart-card">
          <h2 className="section-title">📊 Top Skills in Talent Pool</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={stats.topSkills}>
              <PolarGrid stroke="#2a2a4a" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Radar
                dataKey="count"
                stroke="#6c63ff"
                fill="#6c63ff"
                fillOpacity={0.4}
              />
              <Tooltip
                contentStyle={{ background: "#16213e", border: "1px solid #2a2a4a", borderRadius: "8px" }}
                labelStyle={{ color: "#e2e8f0" }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Feature Cards */}
      <div className="features-grid">
        {[
          { icon: "🧠", title: "AI Analysis", desc: "OpenRouter AI ranks candidates intelligently beyond simple keyword matching" },
          { icon: "🎯", title: "Skill Matching", desc: "Calculates match score based on required and preferred skill overlap" },
          { icon: "📊", title: "Visual Rankings", desc: "See match scores, skill badges and rankings at a glance" },
          { icon: "🔍", title: "Smart Search", desc: "Filter candidates by name or skill instantly" },
        ].map((f) => (
          <div className="feature-card" key={f.title}>
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}