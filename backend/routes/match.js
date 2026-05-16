const express = require("express");
const Candidate = require("../models/Candidate");
const router = express.Router();

// POST /api/match — Basic Skill Matching
router.post("/", async (req, res) => {
  const { requiredSkills, minExperience, preferredSkills = [] } = req.body;

  try {
    const candidates = await Candidate.find({
      experience: { $gte: minExperience || 0 },
    });

    const results = candidates.map((candidate) => {
      const reqMatched = candidate.skills.filter((skill) =>
        requiredSkills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())
      );
      const prefMatched = candidate.skills.filter((skill) =>
        preferredSkills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())
      );

      const requiredScore =
        requiredSkills.length > 0
          ? reqMatched.length / requiredSkills.length
          : 0;

      const preferredScore =
        preferredSkills.length > 0
          ? prefMatched.length / preferredSkills.length
          : 0;

      const totalScore =
        preferredSkills.length > 0
          ? requiredScore * 0.7 + preferredScore * 0.3
          : requiredScore;

      let matchLevel = "Low";
      if (totalScore >= 0.7) matchLevel = "High";
      else if (totalScore >= 0.4) matchLevel = "Medium";

      return {
        ...candidate._doc,
        matchedSkills: reqMatched,
        preferredMatched: prefMatched,
        matchScore: Math.round(totalScore * 100),
        matchLevel,
      };
    });

    const sorted = results
      .filter((c) => c.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;