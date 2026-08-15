const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const Chat = require("./models/Chat");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.get("/health", (req, res) => res.json({ status: "Chat Service running" }));

app.get("/chat/:report_id", async (req, res) => {
  try {
    const { report_id } = req.params;
    const messages = await Chat.find({ report_id: Number(report_id) }).sort({
      timestamp: 1,
    });
    res.json({ messages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error fetching chat history" });
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", (report_id) => {
    socket.join(`report_${report_id}`);
    console.log(`Socket ${socket.id} joined room report_${report_id}`);
  });

  socket.on("sendMessage", async (data) => {
    try {
      const { report_id, sender_id, sender_type, message } = data;
      const newChat = new Chat({ report_id, sender_id, sender_type, message });
      await newChat.save();
      io.to(`report_${report_id}`).emit("receiveMessage", newChat);
    } catch (err) {
      console.error("Error saving message:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5007;
server.listen(PORT, () => console.log(`Chat Service running on port ${PORT}`));
