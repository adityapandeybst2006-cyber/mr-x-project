require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

app.get("/health", (req, res) =>
  res.json({ status: "Notification Service running" }),
);

app.post("/notify", async (req, res) => {
  try {
    const { to, subject, message } = req.body;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text: message,
    });
    res.json({ message: "Notification sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

const PORT = process.env.PORT || 5008;
app.listen(PORT, () =>
  console.log(`Notification Service running on port ${PORT}`),
);
