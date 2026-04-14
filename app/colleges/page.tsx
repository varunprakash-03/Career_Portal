import type { Metadata } from "next";
import { getPublishedColleges } from "@/lib/college-service";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CollegeFilters from "./CollegeFilters";

export const metadata: Metadata = {
  title: "Explore Colleges — PathFinder",
  description:
    "Browse 1000+ verified colleges across India. Filter by location, stream, and fees.",
};

export default async function CollegesPage() {
  const { colleges } = await getPublishedColleges({ limit: 200 });

  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />

      <div style={{ paddingTop: 64 }}>
        {/* Header */}
        <section
          style={{
            padding: "48px 24px 0",
            maxWidth: 1280,
            margin: "0 auto",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#FF6B35",
              fontSize: 12,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: 8,
            }}
          >
            ✦ EXPLORE
          </span>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "#18181b",
              letterSpacing: "-1px",
              marginBottom: 8,
            }}
          >
            Top Colleges in India
          </h1>
          <p style={{ color: "#71717a", fontSize: 15, marginBottom: 32 }}>
            Browse {colleges.length} verified colleges across India
          </p>
        </section>

        {/* Filters + Grid */}
        <CollegeFilters colleges={colleges} />
      </div>

      <Footer />
    </div>
  );
}
