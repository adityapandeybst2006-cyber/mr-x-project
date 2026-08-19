import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import api, { friendlyError } from "../utils/api";
import { ErrorMessage, Loading } from "../components/RequestState";
export default function ChatPage() {
  const { reportId } = useParams();
  const auth = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const socketRef = useRef();
  const endRef = useRef();
  useEffect(() => {
    api
      .get(`/api/chat/chat/${reportId}`)
      .then((r) => setMessages(r.data.messages || []))
      .catch((e) => setError(friendlyError(e)))
      .finally(() => setLoading(false));
    const socket = io(
      import.meta.env.REACT_APP_SOCKET_URL ||
        "https://mr-x-project-6.onrender.com",
    );
    socketRef.current = socket;
    socket.emit("joinRoom", Number(reportId));
    socket.on("receiveMessage", (message) =>
      setMessages((old) => [...old, message]),
    );
    return () => socket.disconnect();
  }, [reportId]);
  useEffect(
    () => endRef.current?.scrollIntoView({ behavior: "smooth" }),
    [messages],
  );
  const send = (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;
    socketRef.current?.emit("sendMessage", {
      report_id: Number(reportId),
      sender_id: auth.user.id,
      sender_type: auth.userType === "ngo" ? "ngo" : "user",
      message,
    });
    setText("");
  };
  return (
    <section className="chat chat-page">
      <div className="chat-header">
        <div>
          <p className="eyebrow">LIVE RESCUE THREAD</p>
          <h1>Rescue chat</h1>
        </div>
        <span className="chat-report">REPORT #{reportId}</span>
      </div>
      {loading && <Loading />}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <div className="messages">
        {messages.map((m) => (
          <div
            key={m._id || `${m.timestamp}-${m.message}`}
            className={`bubble ${Number(m.sender_id) === Number(auth.user.id) ? "mine" : ""}`}
          >
            <p>{m.message}</p>
            <small>
              {m.sender_type === "ngo" ? "Rescue organisation" : "Reporter"}
            </small>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="chat-form" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
        />
        <button>Send</button>
      </form>
    </section>
  );
}
