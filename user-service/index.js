require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const verifyToken = require("./middleware");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "User Service running" }));

// GET profile — protected route
app.get("/profile", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, occupation, email, created_at FROM users WHERE id = $1",
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching profile" });
  }
});

// UPDATE profile — protected route
app.put("/profile", verifyToken, async (req, res) => {
  try {
    const { name, occupation } = req.body;

    const result = await pool.query(
      "UPDATE users SET name = COALESCE($1, name), occupation = COALESCE($2, occupation) WHERE id = $3 RETURNING id, name, occupation, email",
      [name, occupation, req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "Profile updated", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error updating profile" });
  }
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`User Service running on port ${PORT}`));
