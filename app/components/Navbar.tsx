"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import GuidanceModal from "./GuidanceModal";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/colleges", label: "Colleges" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/compare", label: "Compare" },
  { href: "#about", label: "About" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const showDark = isHome && !scrolled;

  return (
    <>
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: showDark ? "transparent" : "rgba(255,255,255,0.96)",
          backdropFilter: showDark ? "none" : "blur(20px)",
          WebkitBackdropFilter: showDark ? "none" : "blur(20px)",
          borderBottom: showDark ? "1px solid transparent" : "1px solid #f0f0f0",
          transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <nav
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 24px",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                overflow: "hidden",
              }}
            >
              <Image
                src="/career_logo.jpeg"
                alt="logo"
                width={34}
                height={34}
              />
            </div>

            <span
              style={{
                fontWeight: 700,
                fontSize: 20,
                letterSpacing: "-0.5px",
                color: showDark ? "#fff" : "#18181b",
                transition: "color 0.35s ease",
              }}
            >
              CareerMentorship
            </span>
          </Link>

          {/* Desktop Links */}
          <div
            className="nav-links-desktop"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
            }}
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href) && link.href !== "#about";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover-underline"
                  style={{
                    color: showDark
                      ? isActive
                        ? "#FF6B35"
                        : "rgba(255,255,255,0.8)"
                      : isActive
                        ? "#FF6B35"
                        : "#52525b",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: isActive ? 600 : 500,
                    transition: "color 0.25s ease",
                    letterSpacing: "-0.1px",
                    position: "relative",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* CTA Button */}
          <button
            onClick={() => setGuidanceOpen(true)}
            className="nav-cta-desktop"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
              color: "#fff",
              padding: "10px 22px",
              borderRadius: 999,
              fontWeight: 600,
              fontSize: 13,
              textDecoration: "none",
              letterSpacing: "-0.1px",
              boxShadow: "0 2px 12px rgba(255,107,53,0.3)",
              transition: "all 0.25s ease",
              border: "none",
              cursor: "pointer",
            }}
          >
            Get Guidance
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="nav-mobile-btn"
            aria-label="Toggle menu"
            style={{
              display: "none",
              alignItems: "center",
              justifyContent: "center",
              background: "none",
              border: "none",
              color: showDark ? "#fff" : "#18181b",
              cursor: "pointer",
              padding: 6,
              borderRadius: 8,
            }}
          >
            {mobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            )}
          </button>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div
            className="nav-mobile-menu"
            style={{
              background: "rgba(11,11,26,0.98)",
              backdropFilter: "blur(20px)",
              padding: "16px 24px 28px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  color: "rgba(255,255,255,0.8)",
                  textDecoration: "none",
                  fontSize: 16,
                  fontWeight: 500,
                  padding: "14px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  transition: "color 0.2s",
                }}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => { setMobileOpen(false); setGuidanceOpen(true); }}
              style={{
                display: "block",
                textAlign: "center",
                marginTop: 18,
                background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                color: "#fff",
                padding: "13px 22px",
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 14,
                width: "100%",
                border: "none",
                cursor: "pointer",
              }}
            >
              Get Guidance
            </button>
          </div>
        )}
      </header>

      <GuidanceModal isOpen={guidanceOpen} onClose={() => setGuidanceOpen(false)} />
    </>
  );
}
