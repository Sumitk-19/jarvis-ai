import { useState, useEffect, useRef } from "react";
import { FaMicrophone, FaStop, FaPaperPlane, FaVolumeUp } from "react-icons/fa";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  const chatEndRef = useRef(null);

  /* ================= AUTO SCROLL ================= */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ================= SAFE SPEAK ================= */
  const speak = (text) => {
    if (!text || typeof text !== "string") return;

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const voices = synth.getVoices();
    const preferred =
      voices.find(v => v.name.includes("Microsoft")) ||
      voices.find(v => v.lang?.includes("en")) ||
      voices[0];

    if (preferred) utterance.voice = preferred;

    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    synth.speak(utterance);
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  /* ================= VOICE INPUT ================= */
  const startListening = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech recognition not supported.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    console.log("Listening...");
    setListening(true);
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    console.log("Heard:", transcript);

    setListening(false);
    sendToAI(transcript);
  };

  recognition.onerror = (event) => {
    console.log("Speech error:", event.error);

    // Ignore no-speech error (normal behavior)
    if (event.error !== "no-speech") {
      alert("Speech recognition error: " + event.error);
    }

    setListening(false);
  };

  recognition.onend = () => {
    setListening(false);
  };

  recognition.start();
};

  /* ================= SEND ================= */
  const sendToAI = async (voiceText = null) => {
    const textToSend =
      typeof voiceText === "string" ? voiceText : input;

    if (!textToSend || typeof textToSend !== "string") return;

    if (!window.electronAPI || !window.electronAPI.askAI) {
      console.error("Electron bridge not ready");
      return;
    }

    setMessages(prev => [
      ...prev,
      { role: "user", content: textToSend }
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await window.electronAPI.askAI(textToSend);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: response || "No response received."
        }
      ]);

      speak(response);

    } catch (err) {
      console.error("AI error:", err);
    }

    setLoading(false);
  };

  return (
    <div className="jarvis-container">
      <div className="grid-bg"></div>

      {/* HUD */}
      <div className={`hud-core ${speaking ? "audio-glow" : ""}`}>
        <div className="outer-ring"></div>
        <div className="middle-ring"></div>
        <div className={`inner-ring ${listening ? "listening" : ""}`}></div>
        <div className="core-text">J.A.R.V.I.S</div>
      </div>

      {/* CHAT PANEL */}
      <div className="chat-panel glass">
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble ${msg.role}`}>
              {msg.content}
            </div>
          ))}

          {loading && (
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        <div className="input-area">
          <input
            value={input}
            placeholder="Type a command..."
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendToAI()}
          />

          <button onClick={() => sendToAI()}>
            <FaPaperPlane />
          </button>

          <button
            onClick={startListening}
            className={listening ? "active" : ""}
          >
            <FaMicrophone />
          </button>

          <button
            onClick={() => {
              const last = messages.at(-1);
              if (last?.role === "assistant") speak(last.content);
            }}
          >
            <FaVolumeUp />
          </button>

          <button onClick={stopSpeech}>
            <FaStop />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;