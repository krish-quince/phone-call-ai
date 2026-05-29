import { useState } from "react";
import './App.css'
import {
  PhoneCall,
  User,
  MessageSquare,
  CheckCircle,
  XCircle,
  MapPin,
  Globe,
  Zap,
  Webhook,
} from "lucide-react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const N8N_WEBHOOK_URL = "https://krishsf7.app.n8n.cloud/webhook/make-call";
const ELEVENLABS_URL = "https://api.elevenlabs.io/v1/convai/twilio/outbound-call";
const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const AGENT_ID = "agent_8301ksmchtabf64at2r10h6ejnc0";
const AGENT_PHONE_NUMBER_ID = "phnum_6801ksmdb691fsbr4bwpt5pe1nwt";

// ─── STATE → LANGUAGE MAP ─────────────────────────────────────────────────────
const STATE_LANGUAGE_MAP = {
  "Andhra Pradesh": "Telugu",
  "Arunachal Pradesh": "English",
  Assam: "Assamese",
  Bihar: "Hindi",
  Chhattisgarh: "Hindi",
  Goa: "Konkani",
  Gujarat: "Gujarati",
  Haryana: "Hindi",
  "Himachal Pradesh": "Hindi",
  Jharkhand: "Hindi",
  Karnataka: "Kannada",
  Kerala: "Malayalam",
  "Madhya Pradesh": "Hindi",
  Maharashtra: "Marathi",
  Manipur: "English",
  Meghalaya: "English",
  Mizoram: "English",
  Nagaland: "English",
  Odisha: "Odia",
  Punjab: "Punjabi",
  Rajasthan: "Hindi",
  Sikkim: "English",
  "Tamil Nadu": "Tamil",
  Telangana: "Telugu",
  Tripura: "Bengali",
  "Uttar Pradesh": "Hindi",
  Uttarakhand: "Hindi",
  "West Bengal": "Bengali",
  Delhi: "Hindi",
  "Jammu & Kashmir": "Hindi",
  Ladakh: "Hindi",
  Puducherry: "Tamil",
  Chandigarh: "Hindi",
  Sindh: "Sindhi",
};

const SUPPORTED_LANGUAGES = [
  "Hindi",
  "English",
  "Marathi",
  "Telugu",
  "Bengali",
  "Tamil",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Punjabi",
  "Sindhi",
  "Odia",
  "Assamese",
];

// ─── NATIVE GREETING (filler while LLM generates — Option 1) ─────────────────
const LANGUAGE_GREETING = {
  Hindi: (n) =>
    `नमस्ते ${n}। Quince Capital की तरफ से आपका स्वागत है।`,
  English: (n) =>
    `Hello ${n}. Welcome to Quince Capital.`,
  Marathi: (n) =>
    `नमस्कार ${n}। Quince Capital मधून आपले स्वागत आहे।`,
  Telugu: (n) =>
    `నమస్కారం ${n}. Quince Capital నుండి స్వాగతం.`,
  Bengali: (n) =>
    `নমস্কার ${n}। Quince Capital থেকে আপনাকে স্বাগতম।`,
  Tamil: (n) =>
    `வணக்கம் ${n}. Quince Capital இலிருந்து வரவேற்கிறோம்.`,
  Gujarati: (n) =>
    `નમસ્તે ${n}। Quince Capital તરફથી આપનું સ્વાગત છે।`,
  Kannada: (n) =>
    `ನಮಸ್ಕಾರ ${n}. Quince Capital ನಿಂದ ಸ್ವಾಗತ.`,
  Malayalam: (n) =>
    `നമസ്കാരം ${n}. Quince Capital-ൽ നിന്ന് സ്വാഗതം.`,
  Punjabi: (n) =>
    `ਸਤ ਸ੍ਰੀ ਅਕਾਲ ${n}। Quince Capital ਵੱਲੋਂ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ।`,
  Sindhi: (n) =>
    `هيلو ${n}. Quince Capital طرفان ڀليڪار.`,
  Odia: (n) =>
    `ନମସ୍କାର ${n}। Quince Capital ତରଫରୁ ଆପଣଙ୍କୁ ସ୍ୱାଗତ।`,
  Assamese: (n) =>
    `নমস্কাৰ ${n}। Quince Capital ৰ পৰা আপোনাক স্বাগতম।`,
};


// ─── MODE CONFIG ──────────────────────────────────────────────────────────────
const MODES = [
  {
    id: "n8n",
    label: "via n8n",
    icon: Webhook,
    description: "Routed through n8n workflow",
    color: "#ff6d3b",
  },
  {
    id: "llm",
    label: "ElevenLabs + LLM",
    icon: Zap,
    description: "Direct · LLM translates message",
    color: "#6c63ff",
  },
];

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode] = useState("n8n");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
    state: "",
    language: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [responseMessage, setResponseMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData((p) => ({
        ...p,
        state: value,
        language: STATE_LANGUAGE_MAP[value] || "Hindi",
      }));
      return;
    }
    setFormData((p) => ({ ...p, [name]: value }));
  };

  // ── MODE 1: n8n ──────────────────────────────────────────────────────────────
  const submitN8n = async (phoneNumber) => {
    const name = formData.name.trim();
    const greetFn = LANGUAGE_GREETING[formData.language] || LANGUAGE_GREETING["Hindi"];
    const greeting = greetFn(name);
  
    const res = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phoneNumber,
        message: formData.message.trim(),
        language: formData.language,
        greeting,
      }),
    });
    if (!res.ok) {
      let errText = "";
      try {
        errText = await res.text();
      } catch (_) {}
      throw new Error(errText || `HTTP ${res.status}`);
    }
    return { conversation_id: "via-n8n" };
  };

  // ── MODE 2: Direct ElevenLabs, LLM translates ────────────────────────────────
  const submitLLM = async (phoneNumber) => {
    const name = formData.name.trim();
    const greetFn =
      LANGUAGE_GREETING[formData.language] || LANGUAGE_GREETING["Hindi"];
    const greeting = greetFn(name);

    const res = await fetch(ELEVENLABS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        agent_id: AGENT_ID,
        agent_phone_number_id: AGENT_PHONE_NUMBER_ID,
        to_number: phoneNumber,
        conversation_initiation_client_data: {
          dynamic_variables: {
            name,
            message: formData.message.trim(), // LLM translates this
            language: formData.language,
            greeting, // native filler, plays instantly
          },
        },
      }),
    });

    let data;
    try {
      data = await res.json();
    } catch (_) {
      throw new Error(`HTTP ${res.status}: Failed to parse response from server`);
    }

    if (!res.ok) throw new Error(data?.detail?.message || `HTTP ${res.status}`);
    return data;
  };

  // ── SUBMIT ────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setResponseMessage("");

    const raw = formData.phone.replace(/\s+/g, "");
    const phone = raw.startsWith("+") ? raw : `+91${raw}`;

    try {
      let data;
      if (mode === "n8n") data = await submitN8n(phone);
      if (mode === "llm") data = await submitLLM(phone);

      setStatus("success");
      setResponseMessage(
        `Call initiated to ${phone} in ${formData.language}.${data.conversation_id !== "via-n8n" ? ` ID: ${data.conversation_id}` : " Routed via n8n."}`,
      );
      setFormData({
        name: "",
        phone: "",
        message: "",
        state: "",
        language: "",
      });
    } catch (err) {
      console.error(err);
      setStatus("error");
      setResponseMessage(`Failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const activeMode = MODES.find((m) => m.id === mode);

  return (
    <div className="app">
      <div className="card">
        {/* HEADER */}
        <div className="header">
          <div className="logo">
            <PhoneCall color="white" size={28} />
          </div>

          <div className="title">
            <h1>AI Voice Caller</h1>
            <p>Quince Capital — Outbound Voice Agent</p>
          </div>
        </div>

        {/* MODE TABS */}
        <div className="mode-tabs">
          {MODES.map((m) => {
            const Icon = m.icon;

            return (
              <button
                key={m.id}
                type="button"
                className={`mode-tab ${mode === m.id ? "active" : ""}`}
                onClick={() => setMode(m.id)}
                style={{
                  "--mode-color": m.color,
                }}
              >
                <div className="tab-icon">
                  <Icon size={16} />
                </div>

                <div className="tab-content">
                  <span className="tab-label">{m.label}</span>
                  <span className="tab-desc">{m.description}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* ACTIVE MODE */}
        <div
          className="mode-badge"
          style={{
            "--mode-color": activeMode.color,
          }}
        >
          <span />
          {activeMode.label} — {activeMode.description}
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>

            <div className="input-box">
              <User size={18} />

              <input
                type="text"
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>

            <div className="input-box">
              <PhoneCall size={18} />

              <input
                type="tel"
                name="phone"
                placeholder="9876543210"
                value={formData.phone}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="row">
            <div className="form-group">
              <label>State</label>

              <div className="input-box">
                <MapPin size={18} />

                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="">Select State</option>

                  {Object.keys(STATE_LANGUAGE_MAP)
                    .sort()
                    .map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Language</label>

              <div className="input-box">
                <Globe size={18} />

                <select
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  required
                  disabled={loading || !formData.state}
                >
                  <option value="">Select Language</option>

                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Message</label>

            <div className="input-box textarea-box">
              <MessageSquare size={18} />

              <textarea
                name="message"
                placeholder="Enter the message the AI will speak..."
                value={formData.message}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            className="submit-btn"
            type="submit"
            disabled={loading || !formData.language}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Processing...
              </>
            ) : (
              `Start Call via ${activeMode.label}`
            )}
          </button>

          {responseMessage && (
            <div className={`response ${status}`}>
              {status === "success" ? (
                <CheckCircle size={18} />
              ) : (
                <XCircle size={18} />
              )}

              <span>{responseMessage}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
