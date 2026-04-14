"use client";
import { useState, useMemo } from "react";
import CollegeCard from "../components/CollegeCard";

type College = {
  id: number;
  name: string;
  location: string;
  state: string;
  featured: boolean;
  coverImage: string;
  description: string;
  types: string[];
  established: number | null;
  approvals: string[];
  amenities: string[];
  avgPackage: number | null;
  highestPackage: number | null;
  placementPct: number | null;
  streams: { name: string; feeMin: number; feeMax: number }[];
  rankings: { body: string; rank: string; year: number | null }[];
};

const streamOptions = [
  "All Streams",
  "Engineering",
  "Medical",
  "Management",
  "Arts",
  "Science",
  "Commerce",
  "Law",
];

export default function CollegeFilters({ colleges }: { colleges: College[] }) {
  const [search, setSearch] = useState("");
  const [streamFilter, setStreamFilter] = useState("All Streams");
  const [locationFilter, setLocationFilter] = useState("All India");

  const locations = useMemo(() => {
    const states = new Set(colleges.map((c) => c.state).filter(Boolean));
    return ["All India", ...Array.from(states).sort()];
  }, [colleges]);

  const filtered = useMemo(() => {
    return colleges.filter((c) => {
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase());
      const matchesStream =
        streamFilter === "All Streams" ||
        c.types.some((t) =>
          t.toLowerCase().includes(streamFilter.toLowerCase()),
        );
      const matchesLocation =
        locationFilter === "All India" || c.state === locationFilter;
      return matchesSearch && matchesStream && matchesLocation;
    });
  }, [colleges, search, streamFilter, locationFilter]);

  const handleReset = () => {
    setSearch("");
    setStreamFilter("All Streams");
    setLocationFilter("All India");
  };

  return (
    <section style={{ padding: "0 24px 96px", maxWidth: 1280, margin: "0 auto" }}>
      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          marginBottom: 32,
          flexWrap: "wrap",
          background: "#fff",
          border: "1px solid #e4e4e7",
          borderRadius: 16,
          padding: "14px 20px",
        }}
      >
        {/* Search */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flex: 1,
            minWidth: 200,
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#a1a1aa"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search colleges or cities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              fontSize: 14,
              color: "#18181b",
              width: "100%",
              background: "transparent",
            }}
          />
        </div>

        <div
          style={{
            width: 1,
            height: 28,
            background: "#e4e4e7",
            flexShrink: 0,
          }}
        />

        {/* Location */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#a1a1aa",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Location
          </span>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              fontSize: 13,
              fontWeight: 500,
              color: "#18181b",
              cursor: "pointer",
              background: "transparent",
              padding: "4px 8px",
            }}
          >
            {locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            width: 1,
            height: 28,
            background: "#e4e4e7",
            flexShrink: 0,
          }}
        />

        {/* Stream */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#a1a1aa",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Stream
          </span>
          <select
            value={streamFilter}
            onChange={(e) => setStreamFilter(e.target.value)}
            style={{
              border: "none",
              outline: "none",
              fontSize: 13,
              fontWeight: 500,
              color: "#18181b",
              cursor: "pointer",
              background: "transparent",
              padding: "4px 8px",
            }}
          >
            {streamOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Reset */}
        <button
          onClick={handleReset}
          style={{
            background: "#FF6B35",
            color: "#fff",
            border: "none",
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s ease",
            marginLeft: "auto",
          }}
        >
          Reset
        </button>
      </div>

      {/* Results count */}
      <p
        style={{
          fontSize: 13,
          color: "#a1a1aa",
          marginBottom: 20,
          fontWeight: 500,
        }}
      >
        Showing {filtered.length} college{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 24px",
            border: "1.5px dashed #e4e4e7",
            borderRadius: 20,
          }}
        >
          <p style={{ fontSize: 15, fontWeight: 500, color: "#71717a" }}>
            No colleges match your filters
          </p>
          <p style={{ fontSize: 13, color: "#a1a1aa", marginTop: 4 }}>
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 24,
          }}
        >
          {filtered.map((college, i) => (
            <CollegeCard key={college.id} college={college} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
