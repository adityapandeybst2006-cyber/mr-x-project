require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const verifyToken = require("./middleware");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) =>
  res.json({ status: "Report Service running" }),
);

// CREATE REPORT — protected route
app.post("/report", verifyToken, async (req, res) => {
  try {
    const {
      animal_name,
      condition,
      what_happened,
      injury_part,
      injury_severity,
      description,
      photo_url,
      lat,
      lng,
    } = req.body;

    if (!condition || !injury_severity) {
      return res
        .status(400)
        .json({ error: "Condition and injury severity are required" });
    }

    const result = await pool.query(
      `INSERT INTO animal_reports 
      (user_id, animal_name, condition, what_happened, injury_part, injury_severity, description, photo_url, lat, lng)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        req.user.id,
        animal_name,
        condition,
        what_happened,
        injury_part,
        injury_severity,
        description,
        photo_url,
        lat,
        lng,
      ],
    );

    res
      .status(201)
      .json({
        message: "Report submitted successfully",
        report: result.rows[0],
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error creating report" });
  }
});

// GET single report
app.get("/report/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT * FROM animal_reports WHERE id = $1",
      [id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json({ report: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching report" });
  }
});

// GET all reports (for NGO dashboard)
app.get("/reports", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM animal_reports ORDER BY created_at DESC",
    );
    res.json({ reports: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching reports" });
  }
});

// GET reports by logged-in user
app.get("/my-reports", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM animal_reports WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id],
    );
    res.json({ reports: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching your reports" });
  }
});

// UPDATE report status (NGO will use this later)
app.put("/report/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      "UPDATE animal_reports SET status = $1 WHERE id = $2 RETURNING *",
      [status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json({ message: "Status updated", report: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error updating status" });
  }
});

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => console.log(`Report Service running on port ${PORT}`));
