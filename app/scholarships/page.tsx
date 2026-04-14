import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScholarshipsContent from "./ScholarshipsContent";

export const metadata: Metadata = {
  title: "Scholarships ??? PathFinder",
  description:
    "Discover scholarships for Indian students. Find merit-based, need-based, and government scholarships.",
};

export default function ScholarshipsPage() {
  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />
      <Suspense
        fallback={
          <div style={{ padding: "100px", textAlign: "center" }}>
            Loading scholarships...
          </div>
        }
      >
        <ScholarshipsContent />
      </Suspense>
      <Footer />
    </div>
  );
}
