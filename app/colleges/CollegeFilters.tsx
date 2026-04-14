"use client";
import { useState, useMemo, useCallback } from "react";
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

const COLLEGE_TYPES = ["Government", "Private", "Deemed", "Autonomous"];
const STREAM_OPTIONS = ["Engineering", "Medical", "Management", "Arts", "Science", "Commerce", "Law", "Polytechnic"];
const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "name_asc", label: "Name (A-Z)" },
  { value: "name_desc", label: "Name (Z-A)" },
  { value: "fee_low", label: "Fee: Low to High" },
  { value: "fee_high", label: "Fee: High to Low" },
  { value: "placement", label: "Placement %" },
  { value: "package", label: "Avg Package" },
];
const APPROVAL_OPTIONS = ["AICTE", "UGC", "NAAC", "NBA", "NIRF"];
const PAGE_SIZE = 24;

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: "1px solid #f0f0f0", paddingBottom: 16, marginBottom: 16 }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          marginBottom: open ? 12 : 0,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: "#18181b", letterSpacing: "-0.1px" }}>
          {title}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#a1a1aa"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && children}
    </div>
  );
}

function CheckboxOption({
  label,
  checked,
  onChange,
  count,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  count?: number;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        cursor: "pointer",
        padding: "4px 0",
        fontSize: 13,
        color: checked ? "#18181b" : "#52525b",
        fontWeight: checked ? 550 : 400,
        transition: "color 0.15s",
      }}
    >
      <span
        style={{
          width: 16,
          height: 16,
          borderRadius: 4,
          border: checked ? "none" : "1.5px solid #d4d4d8",
          background: checked ? "linear-gradient(135deg, #FF6B35, #FF8F65)" : "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          transition: "all 0.15s ease",
        }}
      >
        {checked && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ display: "none" }} />
      <span style={{ flex: 1 }}>{label}</span>
      {count !== undefined && (
        <span style={{ fontSize: 11, color: "#a1a1aa", fontWeight: 500 }}>{count}</span>
      )}
    </label>
  );
}

export default function CollegeFilters({ colleges }: { colleges: College[] }) {
  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedStreams, setSelectedStreams] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [feeRange, setFeeRange] = useState<[number, number]>([0, 50]);
  const [minPlacement, setMinPlacement] = useState(0);
  const [selectedApprovals, setSelectedApprovals] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("relevance");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Derived: unique states
  const states = useMemo(() => {
    const s = new Set(colleges.map((c) => c.state).filter(Boolean));
    return Array.from(s).sort();
  }, [colleges]);

  // Derived: unique cities based on selected state
  const cities = useMemo(() => {
    const subset = selectedState ? colleges.filter((c) => c.state === selectedState) : colleges;
    const c = new Set(subset.map((col) => col.location).filter(Boolean));
    return Array.from(c).sort();
  }, [colleges, selectedState]);

  // Count colleges per type
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    COLLEGE_TYPES.forEach((t) => {
      counts[t] = colleges.filter((c) =>
        c.types.some((ct) => ct.toLowerCase().includes(t.toLowerCase()))
      ).length;
    });
    return counts;
  }, [colleges]);

  // Count per stream
  const streamCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    STREAM_OPTIONS.forEach((s) => {
      counts[s] = colleges.filter((c) =>
        c.types.some((t) => t.toLowerCase().includes(s.toLowerCase()))
      ).length;
    });
    return counts;
  }, [colleges]);

  const toggleArray = useCallback((arr: string[], item: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
    setPage(1);
  }, []);

  const filtered = useMemo(() => {
    const result = colleges.filter((c) => {
      // Search
      if (search) {
        const q = search.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.location.toLowerCase().includes(q) && !c.state.toLowerCase().includes(q)) return false;
      }
      // Type
      if (selectedTypes.length > 0) {
        if (!selectedTypes.some((t) => c.types.some((ct) => ct.toLowerCase().includes(t.toLowerCase())))) return false;
      }
      // Stream
      if (selectedStreams.length > 0) {
        if (!selectedStreams.some((s) => c.types.some((t) => t.toLowerCase().includes(s.toLowerCase())))) return false;
      }
      // State
      if (selectedState && c.state !== selectedState) return false;
      // City
      if (selectedCity && c.location !== selectedCity) return false;
      // Fee Range
      if (c.streams && c.streams.length > 0) {
        const minFee = Math.min(...c.streams.map((s) => s.feeMin));
        const feeInLakh = minFee / 100000;
        if (feeRange[1] < 50 && feeInLakh > feeRange[1]) return false;
        if (feeRange[0] > 0 && feeInLakh < feeRange[0]) return false;
      }
      // Placement
      if (minPlacement > 0 && (c.placementPct == null || c.placementPct < minPlacement)) return false;
      // Approvals
      if (selectedApprovals.length > 0) {
        if (!selectedApprovals.some((a) => (c.approvals || []).some((ca) => ca.toUpperCase().includes(a.toUpperCase())))) return false;
      }
      return true;
    });

    // Sort
    switch (sortBy) {
      case "name_asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name_desc":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "fee_low":
        result.sort((a, b) => {
          const aFee = a.streams.length ? Math.min(...a.streams.map((s) => s.feeMin)) : Infinity;
          const bFee = b.streams.length ? Math.min(...b.streams.map((s) => s.feeMin)) : Infinity;
          return aFee - bFee;
        });
        break;
      case "fee_high":
        result.sort((a, b) => {
          const aFee = a.streams.length ? Math.max(...a.streams.map((s) => s.feeMax)) : 0;
          const bFee = b.streams.length ? Math.max(...b.streams.map((s) => s.feeMax)) : 0;
          return bFee - aFee;
        });
        break;
      case "placement":
        result.sort((a, b) => (b.placementPct || 0) - (a.placementPct || 0));
        break;
      case "package":
        result.sort((a, b) => (b.avgPackage || 0) - (a.avgPackage || 0));
        break;
    }

    return result;
  }, [colleges, search, selectedTypes, selectedStreams, selectedState, selectedCity, feeRange, minPlacement, selectedApprovals, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeFilterCount = [
    selectedTypes.length > 0,
    selectedStreams.length > 0,
    selectedState !== "",
    selectedCity !== "",
    feeRange[0] > 0 || feeRange[1] < 50,
    minPlacement > 0,
    selectedApprovals.length > 0,
  ].filter(Boolean).length;

  const handleReset = () => {
    setSearch("");
    setSelectedTypes([]);
    setSelectedStreams([]);
    setSelectedState("");
    setSelectedCity("");
    setFeeRange([0, 50]);
    setMinPlacement(0);
    setSelectedApprovals([]);
    setSortBy("relevance");
    setPage(1);
  };

  const filterSidebar = (
    <div style={{ width: "100%" }}>
      {/* Search in sidebar */}
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: "1.5px solid #e4e4e7",
            borderRadius: 10,
            padding: "9px 12px",
            background: "#fff",
            transition: "border-color 0.2s",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search colleges..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{
              border: "none",
              outline: "none",
              fontSize: 13,
              color: "#18181b",
              width: "100%",
              background: "transparent",
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(""); setPage(1); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#a1a1aa", padding: 0, display: "flex" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* College Type */}
      <FilterSection title="College Type">
        {COLLEGE_TYPES.map((type) => (
          <CheckboxOption
            key={type}
            label={type}
            checked={selectedTypes.includes(type)}
            onChange={() => toggleArray(selectedTypes, type, setSelectedTypes)}
            count={typeCounts[type]}
          />
        ))}
      </FilterSection>

      {/* Stream */}
      <FilterSection title="Stream">
        {STREAM_OPTIONS.map((stream) => (
          <CheckboxOption
            key={stream}
            label={stream}
            checked={selectedStreams.includes(stream)}
            onChange={() => toggleArray(selectedStreams, stream, setSelectedStreams)}
            count={streamCounts[stream]}
          />
        ))}
      </FilterSection>

      {/* State */}
      <FilterSection title="State">
        <select
          value={selectedState}
          onChange={(e) => { setSelectedState(e.target.value); setSelectedCity(""); setPage(1); }}
          style={{
            width: "100%",
            padding: "9px 12px",
            borderRadius: 8,
            border: "1.5px solid #e4e4e7",
            fontSize: 13,
            color: selectedState ? "#18181b" : "#a1a1aa",
            background: "#fff",
            cursor: "pointer",
            outline: "none",
          }}
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </FilterSection>

      {/* City */}
      <FilterSection title="City" defaultOpen={!!selectedState}>
        <select
          value={selectedCity}
          onChange={(e) => { setSelectedCity(e.target.value); setPage(1); }}
          style={{
            width: "100%",
            padding: "9px 12px",
            borderRadius: 8,
            border: "1.5px solid #e4e4e7",
            fontSize: 13,
            color: selectedCity ? "#18181b" : "#a1a1aa",
            background: "#fff",
            cursor: "pointer",
            outline: "none",
          }}
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </FilterSection>

      {/* Fee Range */}
      <FilterSection title="Fee Range (per year)">
        <div style={{ padding: "0 2px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#FF6B35" }}>
              {feeRange[0] === 0 ? "Free" : `${feeRange[0]}L`}
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#FF6B35" }}>
              {feeRange[1] >= 50 ? "50L+" : `${feeRange[1]}L`}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="range"
              min="0"
              max="50"
              value={feeRange[0]}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v <= feeRange[1]) { setFeeRange([v, feeRange[1]]); setPage(1); }
              }}
              style={{
                flex: 1,
                background: `linear-gradient(to right, #e4e4e7 0%, #e4e4e7 ${(feeRange[0] / 50) * 100}%, #FF6B35 ${(feeRange[0] / 50) * 100}%, #FF6B35 ${(feeRange[1] / 50) * 100}%, #e4e4e7 ${(feeRange[1] / 50) * 100}%, #e4e4e7 100%)`,
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 4 }}>
            <input
              type="range"
              min="0"
              max="50"
              value={feeRange[1]}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= feeRange[0]) { setFeeRange([feeRange[0], v]); setPage(1); }
              }}
              style={{
                flex: 1,
                background: `linear-gradient(to right, #e4e4e7 0%, #e4e4e7 ${(feeRange[0] / 50) * 100}%, #FF6B35 ${(feeRange[0] / 50) * 100}%, #FF6B35 ${(feeRange[1] / 50) * 100}%, #e4e4e7 ${(feeRange[1] / 50) * 100}%, #e4e4e7 100%)`,
              }}
            />
          </div>
        </div>
      </FilterSection>

      {/* Placement Rate */}
      <FilterSection title="Placement Rate" defaultOpen={false}>
        <div style={{ padding: "0 2px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#71717a" }}>Min placement</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#FF6B35" }}>
              {minPlacement > 0 ? `${minPlacement}%+` : "Any"}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={minPlacement}
            onChange={(e) => { setMinPlacement(Number(e.target.value)); setPage(1); }}
            style={{
              width: "100%",
              background: `linear-gradient(to right, #FF6B35 0%, #FF6B35 ${minPlacement}%, #e4e4e7 ${minPlacement}%, #e4e4e7 100%)`,
            }}
          />
        </div>
      </FilterSection>

      {/* Approvals */}
      <FilterSection title="Approvals" defaultOpen={false}>
        {APPROVAL_OPTIONS.map((a) => (
          <CheckboxOption
            key={a}
            label={a}
            checked={selectedApprovals.includes(a)}
            onChange={() => toggleArray(selectedApprovals, a, setSelectedApprovals)}
          />
        ))}
      </FilterSection>

      {/* Reset button */}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={handleReset}
          style={{
            width: "100%",
            padding: "10px 16px",
            borderRadius: 10,
            border: "1.5px solid #FF6B35",
            background: "#FFF5F0",
            color: "#FF6B35",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "all 0.2s ease",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <section style={{ padding: "0 24px 96px", maxWidth: 1280, margin: "0 auto" }}>
      {/* Top bar: result count + sort + mobile filter toggle */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <p style={{ fontSize: 13, color: "#71717a", fontWeight: 500 }}>
            {filtered.length} college{filtered.length !== 1 ? "s" : ""} found
          </p>
          {activeFilterCount > 0 && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#FF6B35",
                background: "#FFF5F0",
                padding: "3px 10px",
                borderRadius: 999,
              }}
            >
              {activeFilterCount} filter{activeFilterCount !== 1 ? "s" : ""} active
            </span>
          )}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {/* Sort */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: "#a1a1aa", fontWeight: 500 }}>Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              style={{
                border: "1.5px solid #e4e4e7",
                borderRadius: 8,
                padding: "7px 10px",
                fontSize: 12,
                fontWeight: 500,
                color: "#18181b",
                background: "#fff",
                cursor: "pointer",
                outline: "none",
              }}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Mobile filter toggle */}
          <button
            type="button"
            className="filter-mobile-toggle"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            style={{
              display: "none",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 10,
              border: "1.5px solid #e4e4e7",
              background: mobileFiltersOpen ? "#FFF5F0" : "#fff",
              color: mobileFiltersOpen ? "#FF6B35" : "#52525b",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="8" y1="12" x2="20" y2="12" />
              <line x1="12" y1="18" x2="20" y2="18" />
            </svg>
            Filters
            {activeFilterCount > 0 && (
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#FF6B35",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Layout: Sidebar + Grid */}
      <div className="colleges-layout" style={{ display: "flex", gap: 28, alignItems: "flex-start" }}>
        {/* Sidebar - desktop */}
        <aside
          className="filter-sidebar-desktop"
          style={{
            width: 260,
            flexShrink: 0,
            background: "#fff",
            border: "1px solid #f0f0f0",
            borderRadius: 16,
            padding: "20px 18px",
            position: "sticky",
            top: 80,
            maxHeight: "calc(100vh - 100px)",
            overflowY: "auto",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#18181b" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF6B35" strokeWidth="2" strokeLinecap="round" style={{ marginRight: 6, verticalAlign: "-2px" }}>
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="8" y1="12" x2="20" y2="12" />
                <line x1="12" y1="18" x2="20" y2="18" />
              </svg>
              Filters
            </h3>
          </div>
          {filterSidebar}
        </aside>

        {/* Mobile filters overlay */}
        {mobileFiltersOpen && (
          <div
            className="filter-sidebar-mobile"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 150,
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(2px)",
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileFiltersOpen(false);
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 300,
                maxWidth: "85vw",
                background: "#fff",
                overflowY: "auto",
                padding: "20px 18px",
                boxShadow: "4px 0 20px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#18181b" }}>Filters</h3>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#71717a", padding: 4 }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              {filterSidebar}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  marginTop: 12,
                }}
              >
                Show {filtered.length} Results
              </button>
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {paged.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 24px",
                border: "1.5px dashed #e4e4e7",
                borderRadius: 20,
              }}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d4d4d8" strokeWidth="1.5" style={{ marginBottom: 12 }}>
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <p style={{ fontSize: 15, fontWeight: 500, color: "#71717a" }}>
                No colleges match your filters
              </p>
              <p style={{ fontSize: 13, color: "#a1a1aa", marginTop: 4 }}>
                Try adjusting your search or filters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                style={{
                  marginTop: 16,
                  padding: "9px 20px",
                  borderRadius: 999,
                  background: "#FF6B35",
                  color: "#fff",
                  border: "none",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: 20,
                }}
              >
                {paged.map((college, i) => (
                  <CollegeCard key={college.id} college={college} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                    marginTop: 36,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 8,
                      border: "1px solid #e4e4e7",
                      background: "#fff",
                      color: page === 1 ? "#d4d4d8" : "#52525b",
                      cursor: page === 1 ? "default" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      fontSize: 13,
                      fontWeight: 500,
                      gap: 4,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .map((p, idx, arr) => (
                      <span key={p}>
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span style={{ padding: "0 4px", color: "#a1a1aa", fontSize: 12 }}>...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setPage(p)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: 8,
                            border: "none",
                            fontSize: 13,
                            fontWeight: p === page ? 700 : 400,
                            cursor: "pointer",
                            background: p === page ? "#FF6B35" : "transparent",
                            color: p === page ? "#fff" : "#71717a",
                            transition: "all 0.15s",
                          }}
                        >
                          {p}
                        </button>
                      </span>
                    ))}

                  <button
                    type="button"
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 8,
                      border: "1px solid #e4e4e7",
                      background: "#fff",
                      color: page === totalPages ? "#d4d4d8" : "#52525b",
                      cursor: page === totalPages ? "default" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      fontSize: 13,
                      fontWeight: 500,
                      gap: 4,
                    }}
                  >
                    Next
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
