require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");
const { getDistanceKm, estimateTimeMinutes } = require("./distance");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) =>
  res.json({ status: "Location Service running" }),
);

// GET nearest NGOs to a given lat/lng
app.get("/nearby-ngos", async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;

    if (!lat || !lng) {
      return res
        .status(400)
        .json({ error: "lat and lng query params are required" });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const maxRadiusKm = radius ? parseFloat(radius) : 50; // default 50km

    // Fetch all NGOs (in real large-scale app, this would be a PostGIS query instead)
    const result = await pool.query(
      "SELECT id, org_name, address, lat, lng, helpline_no, verified FROM ngos",
    );

    const nearbyNgos = result.rows
      .filter((ngo) => ngo.lat && ngo.lng)
      .map((ngo) => {
        const distanceKm = getDistanceKm(userLat, userLng, ngo.lat, ngo.lng);
        const etaMinutes = estimateTimeMinutes(distanceKm);
        return {
          ...ngo,
          distance_km: Math.round(distanceKm * 100) / 100,
          eta_minutes: etaMinutes,
        };
      })
      .filter((ngo) => ngo.distance_km <= maxRadiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    res.json({ count: nearbyNgos.length, ngos: nearbyNgos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error finding nearby NGOs" });
  }
});

// GET distance/ETA between a specific report and a specific NGO
app.get("/match/:report_id/:ngo_id", async (req, res) => {
  try {
    const { report_id, ngo_id } = req.params;

    const reportResult = await pool.query(
      "SELECT lat, lng FROM animal_reports WHERE id = $1",
      [report_id],
    );
    const ngoResult = await pool.query(
      "SELECT lat, lng, org_name, helpline_no FROM ngos WHERE id = $1",
      [ngo_id],
    );

    if (reportResult.rows.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }
    if (ngoResult.rows.length === 0) {
      return res.status(404).json({ error: "NGO not found" });
    }

    const report = reportResult.rows[0];
    const ngo = ngoResult.rows[0];

    const distanceKm = getDistanceKm(report.lat, report.lng, ngo.lat, ngo.lng);
    const etaMinutes = estimateTimeMinutes(distanceKm);

    res.json({
      ngo_name: ngo.org_name,
      helpline_no: ngo.helpline_no,
      distance_km: Math.round(distanceKm * 100) / 100,
      eta_minutes: etaMinutes,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error calculating match" });
  }
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Location Service running on port ${PORT}`));
