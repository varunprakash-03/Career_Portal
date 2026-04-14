"use client";
import { useState, useRef, useEffect } from "react";

type Message = {
  id: number;
  text: string;
  sender: "bot" | "user";
  options?: string[];
};

let msgIdCounter = 0;
function nextId() {
  return ++msgIdCounter;
}

const PRESET_FLOWS: Record<string, { answer: string; followUp?: string[] }> = {
  "What courses are available?": {
    answer:
      "We have a wide range of courses including Engineering (B.Tech, M.Tech), Medical (MBBS, BDS), Management (MBA, BBA), Arts, Science, Commerce, Law, Architecture, and Polytechnic programs. Would you like to know more about any specific stream?",
    followUp: [
      "Tell me about Engineering courses",
      "Tell me about Medical courses",
      "Tell me about Management courses",
      "How do I apply?",
    ],
  },
  "Tell me about Engineering courses": {
    answer:
      "Our partner colleges offer B.Tech, M.Tech, and B.E. programs in branches like Computer Science, Mechanical, Electrical, Civil, Electronics, and more. Top colleges include IITs, NITs, VIT, and SRM. Average placement packages range from 4-25 LPA depending on the college.",
    followUp: [
      "What are the top Engineering colleges?",
      "What is the fee range?",
      "How do I apply?",
    ],
  },
  "Tell me about Medical courses": {
    answer:
      "Medical programs include MBBS, BDS, BAMS, BHMS, B.Pharm, and Nursing. Admission is typically through NEET. Top colleges include AIIMS, JIPMER, CMC Vellore, and various government medical colleges across India.",
    followUp: [
      "What are the top Medical colleges?",
      "What is the fee range?",
      "How do I apply?",
    ],
  },
  "Tell me about Management courses": {
    answer:
      "Management courses include MBA, BBA, PGDM, and executive programs. Admissions are through CAT, MAT, XAT, and other entrance exams. Top institutes include IIMs, XLRI, ISB, and SP Jain.",
    followUp: [
      "What are the top Management colleges?",
      "What is the fee range?",
      "How do I apply?",
    ],
  },
  "How do I apply?": {
    answer:
      "Applying is easy! You can either fill our Free Counselling form or click 'Get Guidance' in the navigation bar. Our expert counsellors will guide you through the entire admission process, from college selection to application submission.",
    followUp: [
      "What documents do I need?",
      "Is counselling really free?",
      "What courses are available?",
    ],
  },
  "What are the top Engineering colleges?": {
    answer:
      "Top Engineering colleges in India include: IIT Bombay, IIT Delhi, IIT Madras, IIT Kanpur, NIT Trichy, BITS Pilani, VIT Vellore, SRM Chennai, and many more. You can compare colleges side-by-side on our Compare page!",
    followUp: [
      "What is the fee range?",
      "How do I apply?",
      "Tell me about placements",
    ],
  },
  "What are the top Medical colleges?": {
    answer:
      "Top Medical colleges include: AIIMS Delhi, JIPMER Puducherry, CMC Vellore, Maulana Azad Medical College, Grant Medical College Mumbai, and King George's Medical University. NEET is the primary entrance exam.",
    followUp: [
      "What is the fee range?",
      "How do I apply?",
      "What documents do I need?",
    ],
  },
  "What are the top Management colleges?": {
    answer:
      "Top Management colleges include: IIM Ahmedabad, IIM Bangalore, IIM Calcutta, XLRI Jamshedpur, ISB Hyderabad, FMS Delhi, and SP Jain Mumbai. CAT is the most common entrance exam.",
    followUp: [
      "What is the fee range?",
      "How do I apply?",
      "Tell me about placements",
    ],
  },
  "What is the fee range?": {
    answer:
      "Fee ranges vary widely: Government colleges: 50K - 2L/year, Private colleges: 1L - 15L/year, Premium private: 10L - 25L/year. We also help you find scholarships that can reduce your fees significantly!",
    followUp: [
      "Tell me about scholarships",
      "How do I apply?",
      "What courses are available?",
    ],
  },
  "Tell me about scholarships": {
    answer:
      "There are many scholarships available! Merit-based, need-based, and category-specific scholarships from government bodies, private organizations, and colleges themselves. Visit our Scholarships page to discover ones you're eligible for.",
    followUp: [
      "How do I apply?",
      "What documents do I need?",
      "What courses are available?",
    ],
  },
  "Tell me about placements": {
    answer:
      "Placement statistics vary by college and course. Top engineering colleges see average packages of 10-25 LPA, while top management institutes report 15-35 LPA averages. Use our Compare feature to see placement data for specific colleges!",
    followUp: [
      "What are the top Engineering colleges?",
      "How do I apply?",
      "What is the fee range?",
    ],
  },
  "What documents do I need?": {
    answer:
      "Typically you'll need: 10th & 12th mark sheets, entrance exam scorecard, transfer certificate, migration certificate, passport-size photos, Aadhaar card, category certificate (if applicable), and income certificate for scholarships.",
    followUp: [
      "How do I apply?",
      "Tell me about scholarships",
      "Is counselling really free?",
    ],
  },
  "Is counselling really free?": {
    answer:
      "Yes, absolutely! Our counselling service is 100% free. We connect you with expert counsellors who will help you choose the right college and course based on your profile, interests, and budget. No hidden charges!",
    followUp: [
      "How do I apply?",
      "What courses are available?",
      "What is the fee range?",
    ],
  },
  "What entrance exams should I prepare for?": {
    answer:
      "It depends on your stream: Engineering - JEE Main/Advanced, BITSAT, VITEEE; Medical - NEET; Management - CAT, MAT, XAT; Law - CLAT, AILET; Architecture - NATA, JEE Paper 2. Our counsellors can help you create a preparation plan!",
    followUp: [
      "How do I apply?",
      "What courses are available?",
      "Tell me about placements",
    ],
  },
  "Can I compare colleges?": {
    answer:
      "Yes! Our Compare feature lets you compare up to 3 colleges side-by-side on parameters like fees, placements, rankings, courses, approvals, and more. Visit the Compare page from the navigation menu.",
    followUp: [
      "What are the top Engineering colleges?",
      "How do I apply?",
      "What is the fee range?",
    ],
  },
};

const INITIAL_OPTIONS = [
  "What courses are available?",
  "How do I apply?",
  "What is the fee range?",
  "Tell me about scholarships",
  "What entrance exams should I prepare for?",
  "Can I compare colleges?",
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi there! I'm your CareerMentorship assistant. How can I help you today?",
      sender: "bot",
      options: INITIAL_OPTIONS,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleOptionClick = (option: string) => {
    const userMsg: Message = {
      id: nextId(),
      text: option,
      sender: "user",
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const flow = PRESET_FLOWS[option];
      if (flow) {
        const botMsg: Message = {
          id: nextId() ,
          text: flow.answer,
          sender: "bot",
          options: flow.followUp,
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        const botMsg: Message = {
          id: nextId() ,
          text: "I'm sorry, I don't have information about that yet. Please try one of the options below or fill our Free Counselling form for personalized guidance!",
          sender: "bot",
          options: INITIAL_OPTIONS.slice(0, 4),
        };
        setMessages((prev) => [...prev, botMsg]);
      }
      setIsTyping(false);
    }, 600);
  };

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text) return;
    setInputValue("");

    const userMsg: Message = { id: nextId(), text, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      // Try to match with preset flows (fuzzy match)
      const lowerText = text.toLowerCase();
      const matchedKey = Object.keys(PRESET_FLOWS).find((key) => {
        const words = key.toLowerCase().split(" ");
        const matchCount = words.filter((w) => lowerText.includes(w)).length;
        return matchCount >= Math.ceil(words.length * 0.4);
      });

      if (matchedKey) {
        const flow = PRESET_FLOWS[matchedKey];
        setMessages((prev) => [
          ...prev,
          {
            id: nextId() + 1,
            text: flow.answer,
            sender: "bot",
            options: flow.followUp,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId() + 1,
            text: "Thanks for your question! While I may not have a specific answer for that, our expert counsellors can help. Please fill the Free Counselling form or try one of these topics:",
            sender: "bot",
            options: INITIAL_OPTIONS.slice(0, 4),
          },
        ]);
      }
      setIsTyping(false);
    }, 800);
  };

  const handleReset = () => {
    setMessages([
      {
        id: nextId(),
        text: "Hi there! I'm your CareerMentorship assistant. How can I help you today?",
        sender: "bot",
        options: INITIAL_OPTIONS,
      },
    ]);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chatbot-fab"
        aria-label="Open chatbot"
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
          color: "#fff",
          border: "none",
          cursor: "pointer",
          boxShadow: "0 6px 24px rgba(255,107,53,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {isOpen ? (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
          </svg>
        )}
      </button>

      {/* Notification dot */}
      {!isOpen && (
        <span
          style={{
            position: "fixed",
            bottom: 76,
            right: 28,
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "#10b981",
            border: "2.5px solid #fff",
            zIndex: 1000,
            animation: "pulse-ring 2s ease-in-out infinite",
          }}
        />
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="chatbot-window animate-scale-in"
          style={{
            position: "fixed",
            bottom: 100,
            right: 28,
            width: 380,
            maxHeight: 520,
            borderRadius: 20,
            background: "#fff",
            boxShadow: "0 20px 60px rgba(0,0,0,0.18), 0 8px 20px rgba(0,0,0,0.08)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 998,
            border: "1px solid #f0f0f0",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
              padding: "18px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>
                  CareerMentorship
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80", display: "inline-block" }} />
                  Online now
                </div>
              </div>
            </div>
            <button
              onClick={handleReset}
              title="Reset chat"
              style={{
                background: "rgba(255,255,255,0.15)",
                border: "none",
                borderRadius: 8,
                padding: "6px 8px",
                cursor: "pointer",
                color: "#fff",
                display: "flex",
                alignItems: "center",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px 16px 8px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              minHeight: 0,
              maxHeight: 340,
            }}
          >
            {messages.map((msg) => (
              <div key={msg.id}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
                    marginBottom: msg.options ? 6 : 0,
                  }}
                >
                  {msg.sender === "bot" && (
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginRight: 8,
                        marginTop: 2,
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                  )}
                  <div
                    style={{
                      maxWidth: "80%",
                      padding: "10px 14px",
                      borderRadius: msg.sender === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                      background: msg.sender === "user" ? "linear-gradient(135deg, #FF6B35, #FF8F65)" : "#f5f5f5",
                      color: msg.sender === "user" ? "#fff" : "#18181b",
                      fontSize: 13,
                      lineHeight: 1.6,
                      fontWeight: 450,
                    }}
                  >
                    {msg.text}
                  </div>
                </div>

                {/* Quick Reply Options */}
                {msg.options && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 6,
                      paddingLeft: 36,
                      marginTop: 6,
                    }}
                  >
                    {msg.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleOptionClick(opt)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 999,
                          border: "1.5px solid #FF6B35",
                          background: "#FFF5F0",
                          color: "#FF6B35",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          whiteSpace: "nowrap",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#FF6B35";
                          e.currentTarget.style.color = "#fff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#FFF5F0";
                          e.currentTarget.style.color = "#FF6B35";
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <div
                  style={{
                    background: "#f5f5f5",
                    borderRadius: "14px 14px 14px 4px",
                    padding: "10px 16px",
                    display: "flex",
                    gap: 4,
                  }}
                >
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#a1a1aa", animationDelay: "0ms" }} />
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#a1a1aa", animationDelay: "150ms" }} />
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#a1a1aa", animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid #f0f0f0",
              display: "flex",
              gap: 8,
              alignItems: "center",
              background: "#fafafa",
            }}
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your question..."
              style={{
                flex: 1,
                border: "1.5px solid #e4e4e7",
                borderRadius: 999,
                padding: "10px 16px",
                fontSize: 13,
                outline: "none",
                background: "#fff",
                color: "#18181b",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => { e.target.style.borderColor = "#FF6B35"; }}
              onBlur={(e) => { e.target.style.borderColor = "#e4e4e7"; }}
            />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              aria-label="Send message"
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: inputValue.trim() ? "linear-gradient(135deg, #FF6B35, #FF8F65)" : "#e4e4e7",
                border: "none",
                cursor: inputValue.trim() ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                flexShrink: 0,
                transition: "all 0.2s ease",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
