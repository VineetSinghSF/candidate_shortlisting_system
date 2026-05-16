const express = require("express");
const Candidate = require("../models/Candidate");
const router = express.Router();

// POST /api/candidates — Add Candidate
router.post("/", async (req, res) => {
  const { name, email, skills, experience, bio } = req.body;
  try {
    const existing = await Candidate.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    const candidate = await Candidate.create({
      name, email, skills, experience, bio,
    });
    res.status(201).json({ message: "Candidate added successfully", candidate });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/candidates/saved — Get Saved Candidates (MUST be before /:id)
router.get("/saved", async (req, res) => {
  try {
    const candidates = await Candidate.find({ saved: true }).sort({ createdAt: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/candidates — Get All Candidates
router.get("/", async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { skills: { $elemMatch: { $regex: search, $options: "i" } } },
        ],
      };
    }
    const candidates = await Candidate.find(query).sort({ createdAt: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/candidates/:id — Get Single Candidate
router.get("/:id", async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate)
      return res.status(404).json({ message: "Candidate not found" });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/candidates/:id/save — Toggle Save
router.put("/:id/save", async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate)
      return res.status(404).json({ message: "Candidate not found" });

    candidate.saved = !candidate.saved;
    await candidate.save();

    res.json({
      message: candidate.saved ? "Candidate saved ⭐" : "Candidate unsaved",
      candidate,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/candidates/:id — Delete Candidate
router.delete("/:id", async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: "Candidate deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;