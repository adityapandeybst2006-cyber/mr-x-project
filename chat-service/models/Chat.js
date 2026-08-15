const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  report_id: { type: Number, required: true },
  sender_id: { type: Number, required: true },
  sender_type: { type: String, enum: ["user", "ngo"], required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Chat", chatSchema);
