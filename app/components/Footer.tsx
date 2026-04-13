import Link from "next/link";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/colleges", label: "Colleges" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/compare", label: "Compare" },
];

const resources = [
  "Entrance Exams",
  "Career Guidance",
  "Study Abroad",
  "Admission Help",
];

export default function Footer() {
  return (
    <footer
      style={{
        background: "#0B0B1A",
        color: "#fff",
        padding: "64px 24px 28px",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Grid */}
        <div
          className="footer-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr 1fr 1fr",
            gap: 48,
            marginBottom: 48,
          }}
        >
          {/* Brand */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.5"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polygon
                    points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
                    fill="#fff"
                    stroke="#fff"
                  />
                </svg>
              </div>
              <span style={{ fontWeight: 700, fontSize: 18 }}>PathFinder</span>
            </div>
            <p
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: 13,
                lineHeight: 1.8,
                maxWidth: 300,
              }}
            >
              AI-powered recommendations, 1000+ colleges, real mentorship
              &mdash; everything you need to navigate India&apos;s higher
              education landscape.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3
              style={{
                fontWeight: 600,
                fontSize: 13,
                marginBottom: 18,
                color: "rgba(255,255,255,0.9)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Quick Links
            </h3>
            {quickLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                style={{
                  display: "block",
                  color: "rgba(255,255,255,0.45)",
                  textDecoration: "none",
                  fontSize: 13,
                  padding: "7px 0",
                  transition: "color 0.2s",
                }}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Resources */}
          <div>
            <h3
              style={{
                fontWeight: 600,
                fontSize: 13,
                marginBottom: 18,
                color: "rgba(255,255,255,0.9)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Resources
            </h3>
            {resources.map((item) => (
              <span
                key={item}
                style={{
                  display: "block",
                  color: "rgba(255,255,255,0.45)",
                  fontSize: 13,
                  padding: "7px 0",
                }}
              >
                {item}
              </span>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h3
              style={{
                fontWeight: 600,
                fontSize: 13,
                marginBottom: 18,
                color: "rgba(255,255,255,0.9)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Contact
            </h3>
            <p
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: 13,
                lineHeight: 2,
              }}
            >
              support@pathfinder.edu
              <br />
              +91 98765 43210
              <br />
              New Delhi, India
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.06)",
            paddingTop: 22,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
            &copy; {new Date().getFullYear()} CareerMentorship. All rights reserved.
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy Policy", "Terms of Service"].map((item) => (
              <span
                key={item}
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.25)",
                  cursor: "pointer",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
