"use client";
import { useState } from "react";
import Link from "next/link";

type CollegeData = {
  id: number;
  name: string;
  location: string;
  state: string;
  coverImage: string;
  description: string;
  types: string[];
  established: number | null;
  featured: boolean;
  approvals: string[];
  amenities: string[];
  avgPackage: number | null;
  highestPackage: number | null;
  placementPct: number | null;
  topRecruiters: string[];
  admissionInfo: string;
  documentsRequired: string[];
  galleryImages: string[];
  contactPhone: string;
  contactEmail: string;
  website: string;
  streams: {
    id: number;
    name: string;
    duration: string;
    courses: string[];
    feeMin: number;
    feeMax: number;
  }[];
  rankings: { id: number; body: string; rank: string; year: number | null }[];
  cutoffs: { id: number; exam: string; category: string; value: string }[];
  scholarships: {
    id: number;
    name: string;
    provider: string;
    type: string;
    amount: string;
    eligibility: string;
    deadline: string | null;
  }[];
};

const tabs = [
  "Overview",
  "Courses",
  "Admissions",
  "Cutoffs",
  "Rankings",
  "Scholarships",
  "Gallery",
];

function formatLPA(val: number | null): string {
  if (!val) return "N/A";
  return `₹${(val / 100000).toFixed(1)} LPA`;
}

export default function CollegeDetail({ college }: { college: CollegeData }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyStatus, setApplyStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [applyError, setApplyError] = useState("");
  const rating = (4.0 + ((college.id * 7) % 10) * 0.1).toFixed(1);

  async function handleApply(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setApplyStatus("submitting");
    setApplyError("");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          city: form.get("city"),
          percentage: Number(form.get("percentage")),
          course: form.get("course"),
          stream: form.get("stream"),
          collegeName: college.name,
          collegeId: college.id,
        }),
      });
      if (res.ok) {
        setApplyStatus("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setApplyError(data.error ?? "Submission failed. Please try again.");
        setApplyStatus("error");
      }
    } catch {
      setApplyError("Network error. Please try again.");
      setApplyStatus("error");
    }
  }

  return (
    <div style={{ paddingTop: 64 }}>
      {/* Back Button */}
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "16px 24px 0",
        }}
      >
        <Link
          href="/colleges"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "#52525b",
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 500,
            transition: "color 0.2s",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back
        </Link>
      </div>

      {/* Header Gradient */}
      <div
        style={{
          height: 140,
          background:
            "linear-gradient(135deg, #7c3aed 0%, #a855f7 30%, #FF6B35 70%, #FF8F65 100%)",
          marginTop: 16,
        }}
      />

      {/* College Info */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginTop: -40,
            marginBottom: 24,
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
            {/* Logo circle */}
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 16,
                background: "#fff",
                border: "3px solid #fff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                color: "#7c3aed",
              }}
            >
              {college.name.charAt(0)}
            </div>
            <div style={{ paddingBottom: 4 }}>
              <h1
                style={{
                  fontSize: "clamp(1.25rem, 3vw, 1.75rem)",
                  fontWeight: 700,
                  color: "#18181b",
                  letterSpacing: "-0.5px",
                }}
              >
                {college.name}
              </h1>
              <p
                style={{
                  fontSize: 13,
                  color: "#71717a",
                  marginTop: 4,
                }}
              >
                {[
                  college.location,
                  college.state,
                  college.established
                    ? `Est. ${college.established}`
                    : null,
                  college.types[0],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>

          {/* Rating */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "#fff",
              border: "1px solid #e4e4e7",
              borderRadius: 12,
              padding: "8px 14px",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="#facc15"
              stroke="none"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span
              style={{ fontSize: 16, fontWeight: 700, color: "#18181b" }}
            >
              {rating}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 28,
            maxWidth: 600,
          }}
        >
          <button
            onClick={() => { setShowApplyModal(true); setApplyStatus("idle"); setApplyError(""); }}
            style={{
              background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "14px 24px",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            Apply Now
          </button>
          <Link
            href={`/compare?colleges=${college.id}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "#fff",
              color: "#52525b",
              border: "1px solid #e4e4e7",
              borderRadius: 12,
              padding: "14px 24px",
              fontSize: 15,
              fontWeight: 600,
              textDecoration: "none",
              transition: "all 0.3s ease",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
            Compare
          </Link>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 0,
            borderBottom: "1px solid #e4e4e7",
            marginBottom: 32,
            overflowX: "auto",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
              style={{
                background: "none",
                border: "none",
                padding: "12px 20px",
                fontSize: 14,
                fontWeight: 500,
                color: activeTab === tab ? "#FF6B35" : "#71717a",
                cursor: "pointer",
                whiteSpace: "nowrap",
                borderBottom:
                  activeTab === tab
                    ? "2px solid #FF6B35"
                    : "2px solid transparent",
                marginBottom: -1,
                transition: "all 0.2s ease",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ minHeight: 400, paddingBottom: 60 }}>
          {activeTab === "Overview" && (
            <OverviewTab college={college} />
          )}
          {activeTab === "Courses" && (
            <CoursesTab streams={college.streams} />
          )}
          {activeTab === "Admissions" && (
            <AdmissionsTab college={college} />
          )}
          {activeTab === "Cutoffs" && (
            <CutoffsTab cutoffs={college.cutoffs} />
          )}
          {activeTab === "Rankings" && (
            <RankingsTab rankings={college.rankings} />
          )}
          {activeTab === "Scholarships" && (
            <ScholarshipsTab scholarships={college.scholarships} />
          )}
          {activeTab === "Gallery" && (
            <GalleryTab images={college.galleryImages} name={college.name} />
          )}
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.4)",
            backdropFilter: "blur(2px)",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowApplyModal(false);
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              padding: 32,
              maxWidth: 480,
              width: "100%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {applyStatus === "success" ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background: "#d1fae5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 16px",
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#18181b", marginBottom: 8 }}>
                  Application Submitted!
                </h3>
                <p style={{ fontSize: 14, color: "#71717a", marginBottom: 24 }}>
                  Your application to {college.name} has been received. We&apos;ll be in touch soon.
                </p>
                <button
                  onClick={() => setShowApplyModal(false)}
                  style={{
                    background: "#18181b",
                    color: "#fff",
                    border: "none",
                    borderRadius: 12,
                    padding: "12px 28px",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: "#18181b" }}>
                    Apply to {college.name}
                  </h3>
                  <button
                    onClick={() => setShowApplyModal(false)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#a1a1aa", padding: 4 }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
                <form onSubmit={handleApply} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {[
                    { name: "name", label: "Full Name", type: "text", required: true },
                    { name: "email", label: "Email", type: "email", required: true },
                    { name: "phone", label: "Phone", type: "tel", required: true },
                    { name: "city", label: "City", type: "text", required: true },
                    { name: "percentage", label: "Percentage (%)", type: "number", required: true },
                    { name: "course", label: "Course of Interest", type: "text", required: true },
                    { name: "stream", label: "Stream", type: "text", required: true },
                  ].map((field) => (
                    <div key={field.name}>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "#52525b", marginBottom: 4 }}>
                        {field.label}
                      </label>
                      <input
                        name={field.name}
                        type={field.type}
                        required={field.required}
                        min={field.type === "number" ? "0" : undefined}
                        max={field.type === "number" ? "100" : undefined}
                        step={field.type === "number" ? "0.1" : undefined}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          border: "1px solid #e4e4e7",
                          borderRadius: 10,
                          fontSize: 14,
                          color: "#18181b",
                          outline: "none",
                        }}
                      />
                    </div>
                  ))}
                  {applyError && (
                    <p style={{ fontSize: 13, color: "#dc2626", background: "#fef2f2", padding: "8px 12px", borderRadius: 8 }}>
                      {applyError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={applyStatus === "submitting"}
                    style={{
                      background: "linear-gradient(135deg, #FF6B35, #FF8F65)",
                      color: "#fff",
                      border: "none",
                      borderRadius: 12,
                      padding: "14px 24px",
                      fontSize: 15,
                      fontWeight: 600,
                      cursor: applyStatus === "submitting" ? "not-allowed" : "pointer",
                      opacity: applyStatus === "submitting" ? 0.7 : 1,
                      marginTop: 4,
                    }}
                  >
                    {applyStatus === "submitting" ? "Submitting..." : "Submit Application"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Tab Components ──────────────────────────────────── */

function OverviewTab({ college }: { college: CollegeData }) {
  return (
    <div className="animate-fade-in">
      {/* Approvals */}
      {college.approvals.length > 0 && (
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}
        >
          {college.approvals.map((a) => (
            <span
              key={a}
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#7c3aed",
                background: "#ede9fe",
                padding: "5px 14px",
                borderRadius: 8,
              }}
            >
              {a}
            </span>
          ))}
        </div>
      )}

      {/* Description */}
      {college.description && (
        <p
          style={{
            fontSize: 15,
            color: "#52525b",
            lineHeight: 1.8,
            marginBottom: 32,
            maxWidth: 800,
          }}
        >
          {college.description}
        </p>
      )}

      {/* Placement Stats */}
      {(college.avgPackage || college.highestPackage || college.placementPct) && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 32,
          }}
        >
          {college.avgPackage && (
            <StatCard
              value={formatLPA(college.avgPackage)}
              label="Avg Package"
              color="#7c3aed"
            />
          )}
          {college.highestPackage && (
            <StatCard
              value={formatLPA(college.highestPackage)}
              label="Highest Package"
              color="#7c3aed"
            />
          )}
          {college.placementPct && (
            <StatCard
              value={`${college.placementPct}%`}
              label="Placement"
              color="#7c3aed"
            />
          )}
        </div>
      )}

      {/* Top Recruiters */}
      {college.topRecruiters.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 12,
            }}
          >
            Top Recruiters
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {college.topRecruiters.map((r) => (
              <span
                key={r}
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#52525b",
                  background: "#f4f4f5",
                  padding: "6px 14px",
                  borderRadius: 8,
                }}
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Preview */}
      {college.galleryImages.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 16,
            }}
          >
            Campus Gallery
          </h3>
          <div style={{ overflow: "hidden", borderRadius: 12 }}>
            <div
              className="animate-marquee"
              style={{
                display: "flex",
                gap: 16,
                width: "max-content",
              }}
            >
              {[...college.galleryImages, ...college.galleryImages].map(
                (img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${college.name} campus ${(i % college.galleryImages.length) + 1}`}
                    style={{
                      width: 280,
                      height: 180,
                      objectFit: "cover",
                      borderRadius: 12,
                      flexShrink: 0,
                    }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      )}

      {/* Amenities */}
      {college.amenities.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 12,
            }}
          >
            Facilities & Amenities
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: 10,
            }}
          >
            {college.amenities.map((a) => (
              <div
                key={a}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  color: "#52525b",
                  padding: "8px 12px",
                  background: "#fafafa",
                  borderRadius: 8,
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {a}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact */}
      {(college.contactPhone || college.contactEmail || college.website) && (
        <div style={{ marginTop: 32 }}>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 12,
            }}
          >
            Contact Information
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
            {college.contactPhone && (
              <div style={{ fontSize: 13, color: "#52525b" }}>
                <span style={{ fontWeight: 600 }}>Phone:</span>{" "}
                {college.contactPhone}
              </div>
            )}
            {college.contactEmail && (
              <div style={{ fontSize: 13, color: "#52525b" }}>
                <span style={{ fontWeight: 600 }}>Email:</span>{" "}
                {college.contactEmail}
              </div>
            )}
            {college.website && (
              <div style={{ fontSize: 13, color: "#52525b" }}>
                <span style={{ fontWeight: 600 }}>Website:</span>{" "}
                <a
                  href={college.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#FF6B35" }}
                >
                  {college.website}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!college.description &&
        !college.avgPackage &&
        college.approvals.length === 0 && (
          <p style={{ color: "#a1a1aa", fontSize: 14 }}>
            Detailed overview coming soon.
          </p>
        )}
    </div>
  );
}

function CoursesTab({
  streams,
}: {
  streams: CollegeData["streams"];
}) {
  if (streams.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Course information coming soon.
      </p>
    );

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {streams.map((stream) => (
          <div
            key={stream.id}
            style={{
              border: "1px solid #e4e4e7",
              borderRadius: 14,
              padding: 24,
              transition: "all 0.3s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "start",
                marginBottom: 12,
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#18181b",
                  }}
                >
                  {stream.name}
                </h3>
                {stream.duration && (
                  <p style={{ fontSize: 12, color: "#71717a", marginTop: 4 }}>
                    Duration: {stream.duration}
                  </p>
                )}
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#059669",
                  background: "#d1fae5",
                  padding: "6px 14px",
                  borderRadius: 8,
                }}
              >
                ₹{(stream.feeMin / 100000).toFixed(1)}L – ₹
                {(stream.feeMax / 100000).toFixed(1)}L
              </div>
            </div>
            {stream.courses.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {stream.courses.map((course) => (
                  <span
                    key={course}
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "#52525b",
                      background: "#f4f4f5",
                      padding: "4px 12px",
                      borderRadius: 6,
                    }}
                  >
                    {course}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AdmissionsTab({ college }: { college: CollegeData }) {
  if (!college.admissionInfo && college.documentsRequired.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Admission details coming soon.
      </p>
    );

  return (
    <div className="animate-fade-in">
      {college.admissionInfo && (
        <div style={{ marginBottom: 32 }}>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 12,
            }}
          >
            Admission Process
          </h3>
          <p
            style={{
              fontSize: 14,
              color: "#52525b",
              lineHeight: 1.8,
              maxWidth: 700,
            }}
          >
            {college.admissionInfo}
          </p>
        </div>
      )}

      {college.documentsRequired.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "#18181b",
              marginBottom: 12,
            }}
          >
            Documents Required
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            {college.documentsRequired.map((doc, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                  color: "#52525b",
                  padding: "10px 14px",
                  background: "#fafafa",
                  borderRadius: 8,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#ede9fe",
                    color: "#7c3aed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </span>
                {doc}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CutoffsTab({ cutoffs }: { cutoffs: CollegeData["cutoffs"] }) {
  if (cutoffs.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Cutoff data coming soon.
      </p>
    );

  return (
    <div className="animate-fade-in">
      <div
        style={{
          border: "1px solid #e4e4e7",
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 13,
          }}
        >
          <thead>
            <tr style={{ background: "#fafafa" }}>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#18181b",
                  borderBottom: "1px solid #e4e4e7",
                }}
              >
                Exam
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#18181b",
                  borderBottom: "1px solid #e4e4e7",
                }}
              >
                Category
              </th>
              <th
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#18181b",
                  borderBottom: "1px solid #e4e4e7",
                }}
              >
                Cutoff
              </th>
            </tr>
          </thead>
          <tbody>
            {cutoffs.map((c) => (
              <tr key={c.id}>
                <td
                  style={{
                    padding: "12px 16px",
                    color: "#52525b",
                    borderBottom: "1px solid #f4f4f5",
                  }}
                >
                  {c.exam}
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    color: "#52525b",
                    borderBottom: "1px solid #f4f4f5",
                  }}
                >
                  {c.category}
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    color: "#18181b",
                    fontWeight: 600,
                    borderBottom: "1px solid #f4f4f5",
                  }}
                >
                  {c.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RankingsTab({
  rankings,
}: {
  rankings: CollegeData["rankings"];
}) {
  if (rankings.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Ranking information coming soon.
      </p>
    );

  return (
    <div className="animate-fade-in">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {rankings.map((r) => (
          <div
            key={r.id}
            style={{
              border: "1px solid #e4e4e7",
              borderRadius: 14,
              padding: 20,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: "#FF6B35",
                marginBottom: 6,
              }}
            >
              #{r.rank}
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#18181b",
                marginBottom: 4,
              }}
            >
              {r.body}
            </div>
            {r.year && (
              <div style={{ fontSize: 12, color: "#a1a1aa" }}>{r.year}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryTab({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  if (images.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Gallery images coming soon.
      </p>
    );

  return (
    <div className="animate-fade-in">
      {/* Infinite scroll strip */}
      <div
        style={{
          overflow: "hidden",
          borderRadius: 16,
          marginBottom: 32,
        }}
      >
        <div
          className="animate-marquee"
          style={{
            display: "flex",
            gap: 16,
            width: "max-content",
          }}
        >
          {[...images, ...images].map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${name} ${(i % images.length) + 1}`}
              style={{
                width: 320,
                height: 220,
                objectFit: "cover",
                borderRadius: 12,
                flexShrink: 0,
              }}
            />
          ))}
        </div>
      </div>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 16,
        }}
      >
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${name} ${i + 1}`}
            style={{
              width: "100%",
              height: 200,
              objectFit: "cover",
              borderRadius: 12,
              transition: "transform 0.3s ease",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              ((e.target as HTMLImageElement).style.transform = "scale(1.03)")
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLImageElement).style.transform = "scale(1)")
            }
          />
        ))}
      </div>
    </div>
  );
}

function ScholarshipsTab({
  scholarships,
}: {
  scholarships: CollegeData["scholarships"];
}) {
  if (scholarships.length === 0)
    return (
      <p className="animate-fade-in" style={{ color: "#a1a1aa", fontSize: 14 }}>
        Scholarship information coming soon.
      </p>
    );

  const typeColors: Record<string, string> = {
    "Merit-Based": "#7c3aed",
    "Need-Based": "#059669",
    "Merit + Need": "#FF6B35",
    "Region-Based": "#2563eb",
  };

  return (
    <div className="animate-fade-in">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: 16,
        }}
      >
        {scholarships.map((s) => {
          const color = typeColors[s.type] ?? "#52525b";
          return (
            <div
              key={s.id}
              style={{
                border: "1px solid #e4e4e7",
                borderRadius: 14,
                padding: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color,
                    background: `${color}15`,
                    padding: "4px 10px",
                    borderRadius: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {s.type}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#059669" }}>
                  {s.amount}
                </span>
              </div>
              <h4
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: "#18181b",
                  marginBottom: 4,
                }}
              >
                {s.name}
              </h4>
              <p style={{ fontSize: 12, color: "#71717a", marginBottom: 10 }}>
                by {s.provider}
              </p>
              <div
                style={{
                  fontSize: 12,
                  color: "#52525b",
                  lineHeight: 1.6,
                  padding: "8px 10px",
                  background: "#fafafa",
                  borderRadius: 8,
                  marginBottom: 10,
                }}
              >
                <span style={{ fontWeight: 600, color: "#18181b" }}>Eligibility:</span>{" "}
                {s.eligibility}
              </div>
              {s.deadline && (
                <div style={{ fontSize: 12, color: "#a1a1aa" }}>
                  Deadline: <strong style={{ color: "#dc2626" }}>{s.deadline}</strong>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({
  value,
  label,
  color,
}: {
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div
      style={{
        border: "1px solid #e4e4e7",
        borderRadius: 14,
        padding: "20px 24px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          color,
          marginBottom: 4,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: "#71717a", fontWeight: 500 }}>
        {label}
      </div>
    </div>
  );
}
