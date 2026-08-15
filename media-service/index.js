require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3Client = require("./s3");
const verifyToken = require("./middleware");

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
});

app.get("/health", (req, res) => res.json({ status: "Media Service running" }));

// UPLOAD PHOTO — protected route
app.post("/upload", verifyToken, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No photo uploaded" });
    }

    const fileName = `mrx_animal_reports/${Date.now()}_${req.file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: fileName,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    });

    await s3Client.send(command);

    const photoUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

    res.status(201).json({
      message: "Photo uploaded successfully",
      photo_url: photoUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error uploading photo" });
  }
});

const PORT = process.env.PORT || 5006;
app.listen(PORT, () => console.log(`Media Service running on port ${PORT}`));
