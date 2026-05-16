const express = require("express");
const Candidate = require("../models/Candidate");
const axios = require("axios");
const router = express.Router();

// POST /api/ai/shortlist — AI Based Shortlisting
router.post("/shortlist", async (req, res) => {
  const { requiredSkills, minExperience, preferredSkills = [] } = req.body;

  try {
    const candidates = await Candidate.find({
      experience: { $gte: minExperience || 0 },
    });

    if (candidates.length === 0) {
      return res.json({ aiResponse: "No candidates found matching the experience criteria." });
    }

    const candidateList = candidates
      .map(
        (c, i) =>
          `${i + 1}. ${c.name} | Skills: ${c.skills.join(", ")} | Experience: ${c.experience} years | Bio: ${c.bio || "N/A"}`
      )
      .join("\n");

    const prompt = `
You are an expert technical recruiter AI. Analyze these candidates and rank them.

Job Requirements:
- Required Skills: ${requiredSkills.join(", ")}
- Minimum Experience: ${minExperience} years
- Preferred Skills: ${preferredSkills.length > 0 ? preferredSkills.join(", ") : "None"}

Candidates:
${candidateList}

Please:
1. Rank candidates from best to worst fit
2. Give each candidate a fit score out of 100
3. Explain in 1-2 lines why each candidate is or isn't suitable
4. Suggest top 3 candidates clearly

Format your response clearly with candidate names and scores.
    `;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-oss-20b:free",
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5000",
          "X-Title": "Candidate Shortlisting System",
        },
      }
    );

    const aiResponse = response.data.choices[0].message.content;
    res.json({ aiResponse, totalCandidatesAnalyzed: candidates.length });
  } catch (err) {
    console.error("OpenRouter Error:", err.response?.data || err.message);
    res.status(500).json({
      message: "AI service error",
      error: err.response?.data?.error?.message || err.message,
    });
  }
});

module.exports = router;