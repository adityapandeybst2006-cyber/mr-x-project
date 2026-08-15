require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("./db");
const verifyToken = require("./middleware");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "NGO Service running" }));

// NGO SIGNUP
app.post("/ngo/signup", async (req, res) => {
  try {
    const {
      org_name,
      registration_no,
      email,
      password,
      address,
      lat,
      lng,
      helpline_no,
      description,
    } = req.body;

    if (!org_name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Org name, email and password are required" });
    }

    const existing = await pool.query("SELECT id FROM ngos WHERE email = $1", [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO ngos 
      (org_name, registration_no, email, password_hash, address, lat, lng, helpline_no, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, org_name, email, address, helpline_no`,
      [
        org_name,
        registration_no,
        email,
        passwordHash,
        address,
        lat,
        lng,
        helpline_no,
        description,
      ],
    );

    const ngo = result.rows[0];
    const token = jwt.sign(
      { id: ngo.id, email: ngo.email, type: "ngo" },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      },
    );

    res.status(201).json({ message: "NGO signup successful", token, ngo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during NGO signup" });
  }
});

// NGO LOGIN
app.post("/ngo/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const result = await pool.query("SELECT * FROM ngos WHERE email = $1", [
      email,
    ]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const ngo = result.rows[0];
    const isMatch = await bcrypt.compare(password, ngo.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: ngo.id, email: ngo.email, type: "ngo" },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      },
    );

    res.json({
      message: "NGO login successful",
      token,
      ngo: {
        id: ngo.id,
        org_name: ngo.org_name,
        email: ngo.email,
        helpline_no: ngo.helpline_no,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error during NGO login" });
  }
});

// GET NGO profile — protected
app.get("/ngo/profile", verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, org_name, registration_no, email, address, lat, lng, helpline_no, description, verified FROM ngos WHERE id = $1",
      [req.ngo.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "NGO not found" });
    }

    res.json({ ngo: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching NGO profile" });
  }
});

// UPDATE NGO profile — protected
app.put("/ngo/profile", verifyToken, async (req, res) => {
  try {
    const { org_name, address, lat, lng, helpline_no, description } = req.body;

    const result = await pool.query(
      `UPDATE ngos SET 
        org_name = COALESCE($1, org_name),
        address = COALESCE($2, address),
        lat = COALESCE($3, lat),
        lng = COALESCE($4, lng),
        helpline_no = COALESCE($5, helpline_no),
        description = COALESCE($6, description)
      WHERE id = $7
      RETURNING id, org_name, address, lat, lng, helpline_no, description`,
      [org_name, address, lat, lng, helpline_no, description, req.ngo.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "NGO not found" });
    }

    res.json({ message: "NGO profile updated", ngo: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error updating NGO profile" });
  }
});

// GET all NGOs (public — for user side listing)
app.get("/ngos", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, org_name, address, lat, lng, helpline_no, description, verified FROM ngos ORDER BY created_at DESC",
    );
    res.json({ ngos: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching NGOs" });
  }
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => console.log(`NGO Service running on port ${PORT}`));
