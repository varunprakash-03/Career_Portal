import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublishedColleges } from "@/lib/college-service";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CollegeFilters from "./CollegeFilters";

export const metadata: Metadata = {
  title: "Explore Colleges — PathFinder",
  description:
    "Browse 1000+ verified colleges across India. Filter by location, stream, and fees.",
};

async function CollegeList() {
  const { colleges } = await getPublishedColleges({ limit: 200 });
  return <CollegeFilters colleges={colleges} />;
}

function CollegeListSkeleton() {
  return (
    <section style={{ padding: "0 24px 96px", maxWidth: 1280, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 28 }}>
        {/* Sidebar skeleton */}
        <div
          className="filter-sidebar-desktop"
          style={{
            width: 260,
            flexShrink: 0,
            background: "#fff",
            border: "1px solid #f0f0f0",
            borderRadius: 16,
            padding: "20px 18px",
          }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ marginBottom: 24 }}>
              <div className="skeleton" style={{ width: "60%", height: 14, borderRadius: 6, marginBottom: 12 }} />
              <div className="skeleton" style={{ width: "100%", height: 10, borderRadius: 4, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "85%", height: 10, borderRadius: 4, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: "70%", height: 10, borderRadius: 4 }} />
            </div>
          ))}
        </div>
        {/* Grid skeleton */}
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: "hidden", border: "1px solid #f0f0f0" }}>
                <div className="skeleton" style={{ width: "100%", paddingTop: "50%" }} />
                <div style={{ padding: "14px 16px 16px" }}>
                  <div className="skeleton" style={{ width: "75%", height: 14, borderRadius: 6, marginBottom: 8 }} />
                  <div className="skeleton" style={{ width: "50%", height: 10, borderRadius: 4, marginBottom: 12 }} />
                  <div style={{ display: "flex", gap: 6 }}>
                    <div className="skeleton" style={{ width: 70, height: 22, borderRadius: 20 }} />
                    <div className="skeleton" style={{ width: 55, height: 22, borderRadius: 20 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CollegesPage() {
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
            Browse verified colleges across India
          </p>
        </section>

        {/* Filters + Grid with Suspense */}
        <Suspense fallback={<CollegeListSkeleton />}>
          <CollegeList />
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}
