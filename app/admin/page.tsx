"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Application {
  id: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  percentage: number;
  course: string;
  stream: string;
  collegeName: string;
  exported: boolean;
  createdAt: string;
}

interface CollegeCounts {
  total: number;
  published: number;
}

function StatCard({
  label,
  value,
  color,
  icon,
  sublabel,
}: {
  label: string;
  value: number | string;
  color: string;
  icon: React.ReactNode;
  sublabel?: string;
}) {
  return (
    <div
      style={{
        background: "var(--bg)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: "20px",
        transition: "box-shadow 0.2s, transform 0.2s",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
        (e.currentTarget as HTMLElement).style.transform = "none";
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "12px" }}>
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: `color-mix(in srgb, ${color} 12%, transparent)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
      <div style={{ fontSize: "26px", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.5px", lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", fontWeight: 500 }}>{label}</div>
      {sublabel && <div style={{ fontSize: "11px", color, marginTop: "2px" }}>{sublabel}</div>}
    </div>
  );
}

function Spinner() {
  return (
    <div
      style={{
        width: "18px",
        height: "18px",
        border: "2.5px solid var(--border)",
        borderTopColor: "var(--purple)",
        borderRadius: "50%",
      }}
      className="animate-spin"
    />
  );
}

export default function AdminDashboard() {
  const [apps, setApps] = useState<Application[]>([]);
  const [collegeCounts, setCollegeCounts] = useState<CollegeCounts>({ total: 0, published: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [appsRes, allColRes, pubColRes] = await Promise.all([
        fetch("/api/applications"),
        fetch("/api/colleges?limit=1"),
        fetch("/api/colleges?status=published&limit=1"),
      ]);
      const [appsData, allColData, pubColData] = await Promise.all([
        appsRes.json(), allColRes.json(), pubColRes.json(),
      ]);
      setApps(Array.isArray(appsData) ? appsData : []);
      setCollegeCounts({
        total: allColData?.total ?? 0,
        published: pubColData?.total ?? 0,
      });
      setLoading(false);
    }
    load();
  }, []);

  const newLeads = apps.filter((a) => !a.exported).length;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = apps.filter((a) => (a.createdAt ?? "").slice(0, 10) === today).length;
  const publishedCount = collegeCounts.published;

  // Top colleges by application count
  const collegeAppCounts: Record<string, number> = {};
  apps.forEach((a) => {
    collegeAppCounts[a.collegeName] = (collegeAppCounts[a.collegeName] ?? 0) + 1;
  });
  const topColleges = Object.entries(collegeAppCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCollegeCount = topColleges[0]?.[1] ?? 1;

  // Stream breakdown
  const streamCounts: Record<string, number> = {};
  apps.forEach((a) => {
    streamCounts[a.stream] = (streamCounts[a.stream] ?? 0) + 1;
  });
  const streamColors: Record<string, string> = {
    Engineering: "#2563eb",
    Management: "#7c3aed",
    Medical: "#dc2626",
    Arts: "#d97706",
    Commerce: "#059669",
    Science: "#0891b2",
    Law: "#ec4899",
    Polytechnic: "#6b7280",
  };

  // City breakdown
  const cityCounts: Record<string, number> = {};
  apps.forEach((a) => {
    cityCounts[a.city] = (cityCounts[a.city] ?? 0) + 1;
  });
  const topCities = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const fmt = (n: number) => {
    if (!n) return "0";
    if (n >= 10000000) return (n / 10000000).toFixed(1) + "Cr";
    if (n >= 100000) return (n / 100000).toFixed(1) + "L";
    if (n >= 1000) return Math.round(n / 1000) + "K";
    return n.toString();
  };

  return (
    <div style={{ padding: "28px 32px", maxWidth: "1200px" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1
          style={{
            fontSize: "22px",
            fontWeight: 700,
            color: "var(--text-primary)",
            letterSpacing: "-0.4px",
            marginBottom: "4px",
          }}
        >
          Dashboard
        </h1>
        <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          Overview of your admissions pipeline
        </p>
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 0", gap: "12px", flexDirection: "column" }}>
          <Spinner />
          <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Loading dashboard…</span>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "12px",
              marginBottom: "24px",
            }}
          >
            <StatCard
              label="Total Applications"
              value={apps.length}
              color="#2563eb"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
            />
            <StatCard
              label="New Leads"
              value={newLeads}
              color="#059669"
              sublabel="Not yet exported"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
            />
            <StatCard
              label="Today"
              value={todayCount}
              color="#7c3aed"
              sublabel="New today"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
            />
            <StatCard
              label="Total Colleges"
              value={collegeCounts.total}
              color="#0891b2"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 22h20M6 22V6l6-4 6 4v16M10 9h4M10 13h4"/></svg>}
            />
            <StatCard
              label="Live Colleges"
              value={publishedCount}
              color="#d97706"
              sublabel="Published"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>}
            />
          </div>

          {/* Charts row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr 1fr",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            {/* Top Colleges */}
            <div
              style={{
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)" }}>Top Colleges</h3>
                <Link href="/admin/applications" style={{ fontSize: "11px", color: "var(--purple)", textDecoration: "none", fontWeight: 500 }}>
                  View all →
                </Link>
              </div>
              {topColleges.length === 0 ? (
                <p style={{ fontSize: "12px", color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>No data yet</p>
              ) : (
                topColleges.map(([name, count]) => (
                  <div key={name} style={{ marginBottom: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontSize: "12px", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "75%" }}>{name}</span>
                      <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", flexShrink: 0 }}>{count}</span>
                    </div>
                    <div style={{ height: "4px", borderRadius: "2px", background: "var(--bg-surface)" }}>
                      <div
                        style={{
                          height: "100%",
                          borderRadius: "2px",
                          background: "linear-gradient(90deg, var(--purple-active), var(--purple))",
                          width: `${(count / maxCollegeCount) * 100}%`,
                          transition: "width 0.6s ease",
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Stream breakdown */}
            <div
              style={{
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
              }}
            >
              <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "16px" }}>By Stream</h3>
              {Object.keys(streamCounts).length === 0 ? (
                <p style={{ fontSize: "12px", color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>No data yet</p>
              ) : (
                <>
                  {/* Donut */}
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
                    <div
                      style={{
                        width: "80px",
                        height: "80px",
                        borderRadius: "50%",
                        position: "relative",
                        background: (() => {
                          const tot = Object.values(streamCounts).reduce((a, b) => a + b, 0) || 1;
                          let pct = 0;
                          const parts = Object.entries(streamCounts).map(([s, c]) => {
                            const start = pct;
                            pct += (c / tot) * 360;
                            return `${streamColors[s] ?? "#94a3b8"} ${start}deg ${pct}deg`;
                          });
                          return `conic-gradient(${parts.join(",")})`;
                        })(),
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: "20px",
                          borderRadius: "50%",
                          background: "var(--bg)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                        }}
                      >
                        {apps.length}
                      </div>
                    </div>
                  </div>
                  {Object.entries(streamCounts).map(([s, c]) => (
                    <div key={s} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "5px" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: streamColors[s] ?? "#94a3b8", flexShrink: 0 }} />
                      <span style={{ fontSize: "11px", color: "var(--text-secondary)", flex: 1 }}>{s}</span>
                      <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-primary)" }}>{c}</span>
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* By city */}
            <div
              style={{
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
              }}
            >
              <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "16px" }}>By City</h3>
              {topCities.length === 0 ? (
                <p style={{ fontSize: "12px", color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>No data yet</p>
              ) : (
                topCities.map(([city, count], i) => (
                  <div
                    key={city}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "7px 0",
                      borderBottom: i < topCities.length - 1 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{city}</span>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: "var(--purple)",
                        background: "var(--purple-soft)",
                        padding: "2px 7px",
                        borderRadius: "99px",
                      }}
                    >
                      {count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent applications */}
          <div
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 20px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <h3 style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)" }}>Recent Applications</h3>
              <Link
                href="/admin/applications"
                style={{
                  fontSize: "11px",
                  color: "var(--purple)",
                  textDecoration: "none",
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                View all
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
            </div>
            {apps.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)", fontSize: "13px" }}>
                No applications yet
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg-subtle)" }}>
                    {["Student", "College", "Course", "City", "Date", "Status"].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "10px 20px",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "var(--text-muted)",
                          letterSpacing: "0.4px",
                          textTransform: "uppercase",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {apps.slice(0, 6).map((a) => (
                    <tr
                      key={a.id}
                      style={{ borderTop: "1px solid var(--border)", transition: "background 0.1s" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--bg-subtle)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <td style={{ padding: "11px 20px", fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>{a.name}</td>
                      <td style={{ padding: "11px 20px", fontSize: "12px", color: "var(--text-secondary)" }}>{a.collegeName}</td>
                      <td style={{ padding: "11px 20px", fontSize: "12px", color: "var(--text-secondary)" }}>{a.course}</td>
                      <td style={{ padding: "11px 20px", fontSize: "12px", color: "var(--text-secondary)" }}>{a.city}</td>
                      <td style={{ padding: "11px 20px", fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                        {(a.createdAt ?? "").slice(0, 10)}
                      </td>
                      <td style={{ padding: "11px 20px" }}>
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: "99px",
                            fontSize: "11px",
                            fontWeight: 600,
                            background: a.exported ? "var(--bg-surface)" : "var(--green-soft)",
                            color: a.exported ? "var(--text-muted)" : "var(--green)",
                          }}
                        >
                          {a.exported ? "Exported" : "New"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick links */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "16px" }}>
            {[
              {
                href: "/admin/colleges",
                title: "Manage Colleges",
                desc: `${collegeCounts.total} colleges · ${publishedCount} published`,
                color: "var(--purple)",
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 22h20M6 22V6l6-4 6 4v16M10 9h4M10 13h4"/></svg>,
              },
              {
                href: "/admin/applications",
                title: "Manage Applications",
                desc: `${apps.length} total · ${newLeads} new leads`,
                color: "#059669",
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "18px 20px",
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-lg)",
                  textDecoration: "none",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = item.color;
                  (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 3px color-mix(in srgb, ${item.color} 10%, transparent)`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "12px",
                    background: `color-mix(in srgb, ${item.color} 10%, transparent)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: item.color,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "2px" }}>{item.title}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{item.desc}</div>
                </div>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--text-muted)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ marginLeft: "auto", flexShrink: 0 }}
                >
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
