import React, { useState, useRef, useEffect } from "react";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  // Auto-scroll on new message
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (text, sender) => {
    setMessages((prev) => [...prev, { text, sender }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userMsg = input.trim();
    if (!userMsg) return;

    addMessage(userMsg, "user");
    setInput("");
    setLoading(true);
    addMessage("Thinking...", "bot");

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY; 
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const payload = { contents: [{ parts: [{ text: userMsg }] }] };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("Gemini API Response:", data);

      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        data?.candidates?.[0]?.output_text ||
        data?.text ||
        "⚠️ No response from AI.";

      // Replace "Thinking..." with real reply
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { text: reply, sender: "bot" };
        return copy;
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          text: "⚠️ Error: Unable to contact API.",
          sender: "bot",
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => setMessages([]);

  return (
    <div className="app-container">
      <header className="header">
        <h1>💬 AI Chatbot</h1>
        <p className="subtitle">Ask anything, and let AI answer instantly.</p>
      </header>

      <main className="chat-container" ref={chatRef}>
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
      </main>

      <form onSubmit={handleSubmit} className="chat-form">
        <textarea
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows="1"
        ></textarea>
        <button type="submit" disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
        <button type="button" className="clear-btn" onClick={handleClear}>
          Clear
        </button>
      </form>
    </div>
  );
}
