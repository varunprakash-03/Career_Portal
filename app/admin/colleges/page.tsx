"use client";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

type ColType =
  | "text" | "number" | "date" | "select" | "multi_select"
  | "status" | "boolean" | "image" | "gallery" | "logo" | "file" | "url";

type Choice = { id: string; label: string; color: string };

type Column = {
  id: number;
  name: string;
  type: ColType;
  options: { choices?: Choice[] } | null;
  order: number;
  width: number;
};

type CellValue =
  | string | number | boolean | null
  | Choice
  | Choice[]
  | { url: string; name: string; size?: number }
  | { items: { url: string; name: string }[] };

type CellEntry = { columnId: number; value: CellValue };

type Row = {
  id: number;
  rowOrder: number;
  createdAt: string;
  updatedAt: string;
  cells: CellEntry[];
};

type SortKey = "name" | "created" | "nirf";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "published" | "draft";
type ViewMode = "card" | "list";

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function getCellValue(row: Row, columnId: number | undefined): CellValue {
  if (!columnId) return null;
  const cell = row.cells.find((c) => c.columnId === columnId);
  return cell?.value ?? null;
}

function getStringValue(row: Row, columnId: number | undefined): string {
  const v = getCellValue(row, columnId);
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  return "";
}

function getNumberValue(row: Row, columnId: number | undefined): number {
  const v = getCellValue(row, columnId);
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isNaN(n) ? Infinity : n;
  }
  return Infinity;
}

function getBooleanValue(row: Row, columnId: number | undefined): boolean {
  const v = getCellValue(row, columnId);
  return v === true;
}

function getChoiceValue(row: Row, columnId: number | undefined): Choice | null {
  const v = getCellValue(row, columnId);
  if (v && typeof v === "object" && "label" in v && "color" in v) return v as Choice;
  return null;
}

// ---------------------------------------------------------------------------
// INLINE SVG ICONS
// ---------------------------------------------------------------------------

function IconSearch({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function IconPlus({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconTrash({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  );
}

function IconEdit({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconX({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconGrid({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function IconList({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function IconStar({ size = 14, filled = false }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function IconChevron({ size = 12, direction = "down" }: { size?: number; direction?: "up" | "down" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: direction === "up" ? "rotate(180deg)" : undefined, transition: "transform 0.2s ease" }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function IconBuilding({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--text-placeholder)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 22h20M6 22V6l6-4 6 4v16M10 9h4M10 13h4M10 17h4" />
    </svg>
  );
}

function IconCheck({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconAlert({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function IconExternal({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// TOAST SYSTEM
// ---------------------------------------------------------------------------

type Toast = {
  id: number;
  type: "success" | "error";
  message: string;
};

let toastId = 0;

function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      display: "flex", flexDirection: "column-reverse", gap: 8,
      pointerEvents: "none",
    }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-fade-in"
          style={{
            pointerEvents: "auto",
            display: "flex", alignItems: "center", gap: 10,
            padding: "12px 16px",
            borderRadius: "var(--radius-md)",
            background: t.type === "success" ? "var(--green)" : "var(--red)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 500,
            boxShadow: "var(--shadow-lg)",
            cursor: "pointer",
            maxWidth: 360,
          }}
          onClick={() => onDismiss(t.id)}
        >
          {t.type === "success" ? <IconCheck size={14} /> : <IconAlert size={14} />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// STATUS BADGE
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: Choice | null }) {
  const isPublished = status?.id === "published";
  const label = status?.label || "Draft";

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px",
      borderRadius: 99,
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: "0.2px",
      background: isPublished ? "var(--green-soft)" : "var(--bg-surface)",
      color: isPublished ? "var(--green)" : "var(--text-muted)",
      border: `1px solid ${isPublished ? "color-mix(in srgb, var(--green) 20%, transparent)" : "var(--border)"}`,
      textTransform: "capitalize",
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: isPublished ? "var(--green)" : "var(--text-placeholder)",
      }} />
      {label}
    </span>
  );
}

// ---------------------------------------------------------------------------
// SKELETON COMPONENTS
// ---------------------------------------------------------------------------

function SkeletonCard() {
  return (
    <div style={{
      background: "var(--bg)",
      borderRadius: "var(--radius-lg)",
      padding: 24,
      border: "1px solid var(--border)",
      boxShadow: "6px 6px 12px rgba(0,0,0,0.04), -4px -4px 10px rgba(255,255,255,0.8)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <div className="skeleton" style={{ width: 140, height: 16, borderRadius: 6 }} />
        <div className="skeleton" style={{ width: 60, height: 22, borderRadius: 99 }} />
      </div>
      <div className="skeleton" style={{ width: "80%", height: 12, borderRadius: 4, marginBottom: 10 }} />
      <div className="skeleton" style={{ width: "60%", height: 12, borderRadius: 4, marginBottom: 16 }} />
      <div style={{ display: "flex", gap: 12 }}>
        <div className="skeleton" style={{ width: 80, height: 24, borderRadius: 6 }} />
        <div className="skeleton" style={{ width: 80, height: 24, borderRadius: 6 }} />
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 16,
      padding: "14px 20px",
      borderBottom: "1px solid var(--border)",
    }}>
      <div className="skeleton" style={{ width: 160, height: 14, borderRadius: 4 }} />
      <div className="skeleton" style={{ width: 100, height: 14, borderRadius: 4 }} />
      <div className="skeleton" style={{ width: 60, height: 22, borderRadius: 99 }} />
      <div className="skeleton" style={{ width: 40, height: 14, borderRadius: 4, marginLeft: "auto" }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// EMPTY STATE
// ---------------------------------------------------------------------------

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "80px 24px", textAlign: "center",
    }} className="animate-fade-in">
      <div style={{
        width: 80, height: 80, borderRadius: 20,
        background: "var(--purple-soft)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 24,
        boxShadow: "6px 6px 12px rgba(0,0,0,0.05), -4px -4px 10px rgba(255,255,255,0.9)",
      }}>
        <IconBuilding size={36} />
      </div>
      <h3 style={{
        fontSize: 18, fontWeight: 700, color: "var(--text-primary)",
        marginBottom: 8, letterSpacing: "-0.3px",
      }}>
        No colleges yet
      </h3>
      <p style={{
        fontSize: 13, color: "var(--text-muted)", maxWidth: 320,
        lineHeight: 1.6, marginBottom: 24,
      }}>
        Get started by adding your first college. You can fill in details like name, location, and ranking after creating it.
      </p>
      <button onClick={onAdd} style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: "10px 20px", borderRadius: "var(--radius-md)",
        background: "var(--purple)", color: "#fff",
        border: "none", fontSize: 13, fontWeight: 600,
        cursor: "pointer", transition: "all 0.2s ease",
        boxShadow: "0 2px 8px color-mix(in srgb, var(--purple) 30%, transparent)",
      }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--purple-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "var(--purple)"; e.currentTarget.style.transform = "none"; }}
      >
        <IconPlus size={14} /> Add College
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONFIRM DIALOG
// ---------------------------------------------------------------------------

function ConfirmDialog({
  open, title, message, onConfirm, onCancel, loading,
}: {
  open: boolean; title: string; message: string;
  onConfirm: () => void; onCancel: () => void; loading?: boolean;
}) {
  if (!open) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 8000,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.25)", backdropFilter: "blur(4px)",
    }} onClick={onCancel}>
      <div
        className="animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg)", borderRadius: "var(--radius-lg)",
          padding: 28, maxWidth: 400, width: "90%",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border)",
        }}
      >
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
          {title}
        </h3>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 24 }}>
          {message}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={onCancel} style={{
            padding: "8px 16px", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)", background: "var(--bg)",
            fontSize: 13, fontWeight: 500, color: "var(--text-secondary)",
            cursor: "pointer", transition: "all 0.15s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg)"; }}
          >
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading} style={{
            padding: "8px 16px", borderRadius: "var(--radius-sm)",
            border: "none", background: "var(--red)", color: "#fff",
            fontSize: 13, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1, transition: "all 0.15s",
          }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.opacity = "0.9"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = loading ? "0.7" : "1"; }}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// EDIT DRAWER
// ---------------------------------------------------------------------------

type EditField = {
  label: string;
  colName: string;
  type: "text" | "number" | "url" | "boolean" | "select";
  choices?: Choice[];
};

const EDIT_FIELDS: EditField[] = [
  { label: "Name", colName: "Name", type: "text" },
  { label: "Status", colName: "Status", type: "select" },
  { label: "Location", colName: "Location", type: "text" },
  { label: "Description", colName: "Description", type: "text" },
  { label: "Website", colName: "Website", type: "url" },
  { label: "NIRF Rank", colName: "NIRF Rank", type: "number" },
  { label: "Featured", colName: "Featured", type: "boolean" },
];

function EditDrawer({
  open, row, columns, colIdMap, onClose, onSave,
}: {
  open: boolean;
  row: Row | null;
  columns: Column[];
  colIdMap: Record<string, number>;
  onClose: () => void;
  onSave: (collegeId: number, columnId: number, value: CellValue) => Promise<void>;
}) {
  const [saving, setSaving] = useState<string | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  if (!row) return null;

  const handleFieldSave = async (colName: string, value: CellValue) => {
    const columnId = colIdMap[colName];
    if (!columnId) return;
    setSaving(colName);
    try {
      await onSave(row.id, columnId, value);
    } finally {
      setSaving(null);
    }
  };

  const getFieldValue = (colName: string): CellValue => {
    const colId = colIdMap[colName];
    return getCellValue(row, colId);
  };

  const statusColumn = columns.find((c) => c.name === "Status");
  const statusChoices = statusColumn?.options?.choices || [
    { id: "published", label: "Published", color: "#059669" },
    { id: "draft", label: "Draft", color: "#a1a1aa" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 7000,
          background: open ? "rgba(0,0,0,0.2)" : "transparent",
          backdropFilter: open ? "blur(3px)" : "none",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.3s ease, backdrop-filter 0.3s ease",
        }}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0,
          width: "min(480px, 90vw)", zIndex: 7001,
          background: "var(--bg)",
          borderLeft: "1px solid var(--border)",
          boxShadow: open ? "var(--shadow-xl)" : "none",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)",
          display: "flex", flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 24px", borderBottom: "1px solid var(--border)",
          flexShrink: 0,
        }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.3px" }}>
              Edit College
            </h2>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
              ID: {row.id}
            </p>
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "none", background: "var(--bg-surface)",
            cursor: "pointer", color: "var(--text-secondary)",
            transition: "all 0.15s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface2)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
          >
            <IconX size={14} />
          </button>
        </div>

        {/* Fields */}
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {EDIT_FIELDS.map((field) => {
              const currentValue = getFieldValue(field.colName);
              const isSaving = saving === field.colName;

              if (field.type === "boolean") {
                const checked = currentValue === true;
                return (
                  <div key={field.colName}>
                    <label style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      cursor: "pointer",
                    }}>
                      <span style={{
                        fontSize: 13, fontWeight: 600,
                        color: "var(--text-primary)",
                      }}>
                        {field.label}
                      </span>
                      <button
                        onClick={() => handleFieldSave(field.colName, !checked)}
                        disabled={isSaving}
                        style={{
                          width: 44, height: 24, borderRadius: 12,
                          border: "none", cursor: isSaving ? "not-allowed" : "pointer",
                          background: checked ? "var(--purple)" : "var(--bg-surface2)",
                          position: "relative", transition: "background 0.2s ease",
                          boxShadow: "inset 1px 1px 3px rgba(0,0,0,0.08)",
                        }}
                      >
                        <span style={{
                          position: "absolute", top: 3, left: checked ? 23 : 3,
                          width: 18, height: 18, borderRadius: "50%",
                          background: "#fff",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                          transition: "left 0.2s ease",
                        }} />
                      </button>
                    </label>
                  </div>
                );
              }

              if (field.type === "select" && field.colName === "Status") {
                const current = currentValue as Choice | null;
                return (
                  <div key={field.colName}>
                    <label style={{
                      display: "block", fontSize: 12, fontWeight: 600,
                      color: "var(--text-secondary)", marginBottom: 6,
                      letterSpacing: "0.3px", textTransform: "uppercase",
                    }}>
                      {field.label}
                    </label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {statusChoices.map((choice) => {
                        const isActive = current?.id === choice.id;
                        return (
                          <button
                            key={choice.id}
                            onClick={() => handleFieldSave(field.colName, choice)}
                            disabled={isSaving}
                            style={{
                              flex: 1,
                              padding: "8px 12px",
                              borderRadius: "var(--radius-sm)",
                              border: `2px solid ${isActive ? "var(--purple)" : "var(--border)"}`,
                              background: isActive ? "var(--purple-soft)" : "var(--bg)",
                              color: isActive ? "var(--purple)" : "var(--text-secondary)",
                              fontSize: 13, fontWeight: isActive ? 600 : 450,
                              cursor: isSaving ? "not-allowed" : "pointer",
                              transition: "all 0.15s ease",
                              textTransform: "capitalize",
                            }}
                            onMouseEnter={(e) => {
                              if (!isActive) e.currentTarget.style.borderColor = "var(--purple-medium)";
                            }}
                            onMouseLeave={(e) => {
                              if (!isActive) e.currentTarget.style.borderColor = "var(--border)";
                            }}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return (
                <EditTextField
                  key={field.colName}
                  label={field.label}
                  type={field.type === "url" ? "url" : field.type === "number" ? "number" : "text"}
                  value={typeof currentValue === "string" || typeof currentValue === "number" ? String(currentValue) : ""}
                  saving={isSaving}
                  onSave={(val) => {
                    const parsed = field.type === "number" ? Number(val) : val;
                    handleFieldSave(field.colName, parsed as CellValue);
                  }}
                />
              );
            })}
          </div>

          {/* Metadata */}
          <div style={{
            marginTop: 32, padding: 16, borderRadius: "var(--radius-md)",
            background: "var(--bg-subtle)", border: "1px solid var(--border)",
          }}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
              Created: {new Date(row.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
            </p>
            <p style={{ fontSize: 11, color: "var(--text-muted)" }}>
              Updated: {new Date(row.updatedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// EDIT TEXT FIELD (with debounced save-on-blur)
// ---------------------------------------------------------------------------

function EditTextField({
  label, type, value, saving, onSave,
}: {
  label: string;
  type: "text" | "number" | "url";
  value: string;
  saving: boolean;
  onSave: (value: string) => void;
}) {
  const [local, setLocal] = useState(value);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const handleBlur = () => {
    setFocused(false);
    if (local !== value) {
      onSave(local);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  const isTextArea = label === "Description";

  const sharedStyle: CSSProperties = {
    width: "100%",
    padding: isTextArea ? "10px 12px" : "9px 12px",
    borderRadius: "var(--radius-sm)",
    border: `1.5px solid ${focused ? "var(--purple)" : "var(--border)"}`,
    background: "var(--bg)",
    fontSize: 13,
    color: "var(--text-primary)",
    outline: "none",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    boxShadow: focused
      ? "0 0 0 3px color-mix(in srgb, var(--purple) 12%, transparent)"
      : "inset 2px 2px 4px rgba(0,0,0,0.03)",
    fontFamily: "inherit",
    lineHeight: 1.5,
    resize: "vertical" as const,
  };

  return (
    <div>
      <label style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        fontSize: 12, fontWeight: 600, color: "var(--text-secondary)",
        marginBottom: 6, letterSpacing: "0.3px", textTransform: "uppercase",
      }}>
        {label}
        {saving && (
          <span style={{
            fontSize: 11, color: "var(--purple)", fontWeight: 500,
            textTransform: "none", letterSpacing: 0,
          }}>
            Saving...
          </span>
        )}
      </label>
      {isTextArea ? (
        <textarea
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          rows={4}
          style={sharedStyle}
          placeholder={`Enter ${label.toLowerCase()}...`}
        />
      ) : (
        <input
          type={type}
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={sharedStyle}
          placeholder={`Enter ${label.toLowerCase()}...`}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// COLLEGE CARD (neumorphic)
// ---------------------------------------------------------------------------

function CollegeCard({
  row, colIdMap, onEdit, onDelete,
}: {
  row: Row;
  colIdMap: Record<string, number>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const name = getStringValue(row, colIdMap["Name"]) || "Untitled";
  const location = getStringValue(row, colIdMap["Location"]);
  const status = getChoiceValue(row, colIdMap["Status"]);
  const featured = getBooleanValue(row, colIdMap["Featured"]);
  const nirfRank = getNumberValue(row, colIdMap["NIRF Rank"]);
  const website = getStringValue(row, colIdMap["Website"]);
  const established = getNumberValue(row, colIdMap["Established"]);

  return (
    <div
      className="animate-fade-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "var(--bg)",
        borderRadius: "var(--radius-lg)",
        padding: 24,
        border: "1px solid var(--border)",
        cursor: "default",
        transition: "all 0.25s ease",
        boxShadow: hovered
          ? "8px 8px 16px rgba(0,0,0,0.06), -6px -6px 14px rgba(255,255,255,0.9), 0 0 0 1px color-mix(in srgb, var(--purple) 10%, transparent)"
          : "5px 5px 10px rgba(0,0,0,0.04), -3px -3px 8px rgba(255,255,255,0.8)",
        transform: hovered ? "translateY(-2px)" : "none",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Featured indicator */}
      {featured && (
        <div style={{
          position: "absolute", top: 0, right: 0,
          width: 0, height: 0,
          borderLeft: "32px solid transparent",
          borderTop: "32px solid var(--amber)",
          opacity: 0.8,
        }}>
          <span style={{
            position: "absolute", top: -28, right: 3,
            color: "#fff", fontSize: 10,
          }}>
            <IconStar size={10} filled />
          </span>
        </div>
      )}

      {/* Top row: Name + Status */}
      <div style={{
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        gap: 12, marginBottom: 12,
      }}>
        <h3 style={{
          fontSize: 15, fontWeight: 700, color: "var(--text-primary)",
          letterSpacing: "-0.2px", lineHeight: 1.3,
          flex: 1, overflow: "hidden", textOverflow: "ellipsis",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
        }}>
          {name}
        </h3>
        <StatusBadge status={status} />
      </div>

      {/* Location */}
      {location && (
        <p style={{
          fontSize: 12.5, color: "var(--text-secondary)",
          marginBottom: 12, display: "flex", alignItems: "center", gap: 4,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
          </svg>
          {location}
        </p>
      )}

      {/* Stats row */}
      <div style={{
        display: "flex", gap: 16, marginBottom: 16,
        flexWrap: "wrap",
      }}>
        {nirfRank !== Infinity && (
          <div style={{
            display: "flex", flexDirection: "column",
          }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.4px" }}>
              NIRF
            </span>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--purple)", fontVariantNumeric: "tabular-nums" }}>
              #{nirfRank}
            </span>
          </div>
        )}
        {established !== Infinity && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.4px" }}>
              Est.
            </span>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}>
              {established}
            </span>
          </div>
        )}
        {website && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.4px" }}>
              Web
            </span>
            <a
              href={website.startsWith("http") ? website : `https://${website}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 12, color: "var(--purple)", textDecoration: "none",
                display: "flex", alignItems: "center", gap: 3,
                fontWeight: 500,
              }}
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline"; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none"; }}
            >
              Visit <IconExternal size={10} />
            </a>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{
        display: "flex", gap: 8,
        opacity: hovered ? 1 : 0.6,
        transition: "opacity 0.2s ease",
      }}>
        <button
          onClick={onEdit}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            background: "var(--bg)",
            fontSize: 12, fontWeight: 500,
            color: "var(--text-secondary)",
            cursor: "pointer", transition: "all 0.15s ease",
            boxShadow: "2px 2px 4px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--purple)";
            e.currentTarget.style.color = "var(--purple)";
            e.currentTarget.style.background = "var(--purple-soft)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.background = "var(--bg)";
          }}
        >
          <IconEdit size={12} /> Edit
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            background: "var(--bg)",
            fontSize: 12, fontWeight: 500,
            color: "var(--text-secondary)",
            cursor: "pointer", transition: "all 0.15s ease",
            boxShadow: "2px 2px 4px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--red)";
            e.currentTarget.style.color = "var(--red)";
            e.currentTarget.style.background = "var(--red-soft)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.background = "var(--bg)";
          }}
        >
          <IconTrash size={12} /> Delete
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// COLLEGE LIST ROW
// ---------------------------------------------------------------------------

function CollegeListRow({
  row, colIdMap, index, onEdit, onDelete,
}: {
  row: Row;
  colIdMap: Record<string, number>;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const name = getStringValue(row, colIdMap["Name"]) || "Untitled";
  const location = getStringValue(row, colIdMap["Location"]);
  const status = getChoiceValue(row, colIdMap["Status"]);
  const featured = getBooleanValue(row, colIdMap["Featured"]);
  const nirfRank = getNumberValue(row, colIdMap["NIRF Rank"]);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 160px 100px 80px 100px",
        alignItems: "center",
        gap: 12,
        padding: "12px 20px",
        borderBottom: "1px solid var(--border)",
        background: hovered
          ? "var(--bg-subtle)"
          : index % 2 === 0
          ? "var(--bg)"
          : "color-mix(in srgb, var(--bg-subtle) 50%, var(--bg))",
        transition: "all 0.15s ease",
        transform: hovered ? "translateX(2px)" : "none",
      }}
    >
      {/* Name + Featured */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        {featured && (
          <span style={{ color: "var(--amber)", flexShrink: 0 }}>
            <IconStar size={13} filled />
          </span>
        )}
        <span style={{
          fontSize: 13, fontWeight: 600, color: "var(--text-primary)",
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {name}
        </span>
      </div>

      {/* Location */}
      <span style={{
        fontSize: 12.5, color: "var(--text-secondary)",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>
        {location || "--"}
      </span>

      {/* Status */}
      <StatusBadge status={status} />

      {/* NIRF */}
      <span style={{
        fontSize: 12.5, color: nirfRank !== Infinity ? "var(--purple)" : "var(--text-placeholder)",
        fontWeight: nirfRank !== Infinity ? 600 : 400,
        fontVariantNumeric: "tabular-nums",
      }}>
        {nirfRank !== Infinity ? `#${nirfRank}` : "--"}
      </span>

      {/* Actions */}
      <div style={{
        display: "flex", gap: 4, justifyContent: "flex-end",
        opacity: hovered ? 1 : 0,
        transition: "opacity 0.15s ease",
      }}>
        <button
          onClick={onEdit}
          style={{
            width: 32, height: 32, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "none", background: "transparent",
            cursor: "pointer", color: "var(--text-muted)",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--purple-soft)";
            e.currentTarget.style.color = "var(--purple)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-muted)";
          }}
          title="Edit"
        >
          <IconEdit size={14} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          style={{
            width: 32, height: 32, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "none", background: "transparent",
            cursor: "pointer", color: "var(--text-muted)",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--red-soft)";
            e.currentTarget.style.color = "var(--red)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-muted)";
          }}
          title="Delete"
        >
          <IconTrash size={14} />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN PAGE COMPONENT
// ---------------------------------------------------------------------------

export default function CollegesPage() {
  // Data state
  const [columns, setColumns] = useState<Column[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  // UI state
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  // Edit/delete state
  const [editingRow, setEditingRow] = useState<Row | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [adding, setAdding] = useState(false);

  // Toast state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Refs
  const sortRef = useRef<HTMLDivElement>(null);

  // Column ID map for easy lookup
  const colIdMap = useMemo(() => {
    const map: Record<string, number> = {};
    columns.forEach((c) => { map[c.name] = c.id; });
    return map;
  }, [columns]);

  // Toast helpers
  const addToast = useCallback((type: "success" | "error", message: string) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Close sort dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ---------------------------------------------------------------------------
  // DATA FETCHING
  // ---------------------------------------------------------------------------

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [colRes, rowRes] = await Promise.all([
        fetch("/api/columns"),
        fetch("/api/colleges?status=all&limit=200"),
      ]);

      if (!colRes.ok || !rowRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const colData: Column[] = await colRes.json();
      const rowData = await rowRes.json();

      setColumns(colData);
      setRows(rowData.rows ?? []);
    } catch {
      addToast("error", "Failed to load colleges. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ---------------------------------------------------------------------------
  // FILTERING + SORTING
  // ---------------------------------------------------------------------------

  const filteredRows = useMemo(() => {
    let result = [...rows];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((r) => {
        const name = getStringValue(r, colIdMap["Name"]).toLowerCase();
        const location = getStringValue(r, colIdMap["Location"]).toLowerCase();
        return name.includes(q) || location.includes(q);
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((r) => {
        const status = getChoiceValue(r, colIdMap["Status"]);
        if (statusFilter === "published") return status?.id === "published";
        return !status || status.id !== "published";
      });
    }

    // Featured filter
    if (featuredOnly) {
      result = result.filter((r) => getBooleanValue(r, colIdMap["Featured"]));
    }

    // Sort
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "name": {
          const aName = getStringValue(a, colIdMap["Name"]).toLowerCase();
          const bName = getStringValue(b, colIdMap["Name"]).toLowerCase();
          cmp = aName.localeCompare(bName);
          break;
        }
        case "created": {
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        }
        case "nirf": {
          cmp = getNumberValue(a, colIdMap["NIRF Rank"]) - getNumberValue(b, colIdMap["NIRF Rank"]);
          break;
        }
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    return result;
  }, [rows, searchQuery, statusFilter, featuredOnly, sortKey, sortDir, colIdMap]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const handleAddCollege = useCallback(async () => {
    if (adding) return;
    setAdding(true);
    try {
      const res = await fetch("/api/colleges", { method: "POST" });
      if (!res.ok) throw new Error("Failed to create college");
      const newRow = await res.json();
      // Normalize cells to array format
      const normalized: Row = {
        id: newRow.id,
        rowOrder: newRow.rowOrder,
        createdAt: newRow.createdAt,
        updatedAt: newRow.updatedAt,
        cells: Array.isArray(newRow.cells)
          ? newRow.cells.map((c: { columnId: number; value: unknown }) => ({ columnId: c.columnId, value: c.value as CellValue }))
          : [],
      };
      setRows((prev) => [...prev, normalized]);
      addToast("success", "College created. Click Edit to add details.");

      // Open edit drawer for the new college
      setEditingRow(normalized);
      setDrawerOpen(true);
    } catch {
      addToast("error", "Failed to create college.");
    } finally {
      setAdding(false);
    }
  }, [adding, addToast]);

  const handleDeleteCollege = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const targetId = deleteTarget.id;

    // Optimistic delete
    const prevRows = rows;
    setRows((prev) => prev.filter((r) => r.id !== targetId));
    setDeleteTarget(null);

    try {
      const res = await fetch(`/api/colleges/${targetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      addToast("success", "College deleted.");

      // Close edit drawer if currently editing the deleted college
      if (editingRow?.id === targetId) {
        setDrawerOpen(false);
        setEditingRow(null);
      }
    } catch {
      setRows(prevRows); // Revert
      addToast("error", "Failed to delete college.");
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, rows, addToast, editingRow]);

  const handleCellSave = useCallback(async (
    collegeId: number, columnId: number, value: CellValue,
  ) => {
    // Optimistic update
    const prevRows = rows;
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== collegeId) return r;
        const cellIdx = r.cells.findIndex((c) => c.columnId === columnId);
        const newCells = [...r.cells];
        if (cellIdx >= 0) {
          newCells[cellIdx] = { ...newCells[cellIdx], value };
        } else {
          newCells.push({ columnId, value });
        }
        return { ...r, cells: newCells, updatedAt: new Date().toISOString() };
      }),
    );

    // Also update the editingRow so the drawer reflects the change
    setEditingRow((prev) => {
      if (!prev || prev.id !== collegeId) return prev;
      const cellIdx = prev.cells.findIndex((c) => c.columnId === columnId);
      const newCells = [...prev.cells];
      if (cellIdx >= 0) {
        newCells[cellIdx] = { ...newCells[cellIdx], value };
      } else {
        newCells.push({ columnId, value });
      }
      return { ...prev, cells: newCells, updatedAt: new Date().toISOString() };
    });

    try {
      const res = await fetch("/api/cells", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId, columnId, value }),
      });
      if (!res.ok) throw new Error("Save failed");
    } catch {
      setRows(prevRows); // Revert
      addToast("error", "Failed to save change.");
    }
  }, [rows, addToast]);

  const openEdit = useCallback((row: Row) => {
    setEditingRow(row);
    setDrawerOpen(true);
  }, []);

  const closeEdit = useCallback(() => {
    setDrawerOpen(false);
    // Delay clearing editingRow so exit animation plays
    setTimeout(() => setEditingRow(null), 350);
  }, []);

  // ---------------------------------------------------------------------------
  // SORT OPTIONS
  // ---------------------------------------------------------------------------

  const SORT_OPTIONS: { key: SortKey; label: string }[] = [
    { key: "name", label: "Name" },
    { key: "created", label: "Created Date" },
    { key: "nirf", label: "NIRF Rank" },
  ];

  // ---------------------------------------------------------------------------
  // RENDER
  // ---------------------------------------------------------------------------

  const totalCount = rows.length;
  const filteredCount = filteredRows.length;

  return (
    <div style={{
      padding: "24px 24px 48px",
      maxWidth: 1280,
      margin: "0 auto",
    }}>
      {/* Page header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 24, gap: 16, flexWrap: "wrap",
      }}>
        <div>
          <h1 style={{
            fontSize: 22, fontWeight: 800, color: "var(--text-primary)",
            letterSpacing: "-0.5px", lineHeight: 1.2,
          }}>
            Colleges
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
            {loading ? "Loading..." : `${totalCount} total ${totalCount === 1 ? "college" : "colleges"}`}
            {!loading && filteredCount !== totalCount && ` \u00B7 ${filteredCount} shown`}
          </p>
        </div>
        <button
          onClick={handleAddCollege}
          disabled={adding || loading}
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "10px 20px", borderRadius: "var(--radius-md)",
            background: "var(--purple)", color: "#fff",
            border: "none", fontSize: 13, fontWeight: 600,
            cursor: adding || loading ? "not-allowed" : "pointer",
            opacity: adding || loading ? 0.7 : 1,
            transition: "all 0.2s ease",
            boxShadow: "0 2px 8px color-mix(in srgb, var(--purple) 30%, transparent)",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            if (!adding && !loading) {
              e.currentTarget.style.background = "var(--purple-hover)";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 4px 12px color-mix(in srgb, var(--purple) 40%, transparent)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--purple)";
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.boxShadow = "0 2px 8px color-mix(in srgb, var(--purple) 30%, transparent)";
          }}
        >
          {adding ? (
            <span className="animate-spin" style={{
              width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)",
              borderTopColor: "#fff", borderRadius: "50%", display: "inline-block",
            }} />
          ) : (
            <IconPlus size={14} />
          )}
          {adding ? "Creating..." : "Add College"}
        </button>
      </div>

      {/* Toolbar */}
      <div style={{
        display: "flex", flexDirection: "column", gap: 12,
        marginBottom: 24,
      }}>
        {/* Search bar */}
        <div style={{
          position: "relative", maxWidth: 480, width: "100%",
          margin: "0 auto",
        }}>
          <div style={{
            position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
            color: "var(--text-muted)", display: "flex", pointerEvents: "none",
          }}>
            <IconSearch size={15} />
          </div>
          <input
            type="text"
            placeholder="Search by name or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 40px",
              borderRadius: "var(--radius-md)",
              border: "1.5px solid var(--border)",
              background: "var(--bg)",
              fontSize: 13,
              color: "var(--text-primary)",
              outline: "none",
              transition: "all 0.2s ease",
              boxShadow: "inset 2px 2px 5px rgba(0,0,0,0.03), inset -2px -2px 5px rgba(255,255,255,0.5)",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--purple)";
              e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in srgb, var(--purple) 10%, transparent)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.boxShadow = "inset 2px 2px 5px rgba(0,0,0,0.03), inset -2px -2px 5px rgba(255,255,255,0.5)";
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer",
                color: "var(--text-muted)", display: "flex", padding: 4,
              }}
            >
              <IconX size={12} />
            </button>
          )}
        </div>

        {/* Filters row */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: 12, flexWrap: "wrap",
        }}>
          {/* Left: Status + Featured + Sort */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {/* Status filter tabs */}
            <div style={{
              display: "inline-flex", borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)", overflow: "hidden",
              background: "var(--bg)",
              boxShadow: "2px 2px 5px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
            }}>
              {(["all", "published", "draft"] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  style={{
                    padding: "6px 14px",
                    border: "none",
                    fontSize: 12,
                    fontWeight: statusFilter === s ? 600 : 450,
                    color: statusFilter === s ? "var(--purple)" : "var(--text-secondary)",
                    background: statusFilter === s ? "var(--purple-soft)" : "transparent",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    textTransform: "capitalize",
                    borderRight: "1px solid var(--border)",
                  }}
                  onMouseEnter={(e) => {
                    if (statusFilter !== s) e.currentTarget.style.background = "var(--bg-subtle)";
                  }}
                  onMouseLeave={(e) => {
                    if (statusFilter !== s) e.currentTarget.style.background = "transparent";
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Featured toggle */}
            <button
              onClick={() => setFeaturedOnly((p) => !p)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "6px 12px", borderRadius: "var(--radius-sm)",
                border: `1.5px solid ${featuredOnly ? "var(--amber)" : "var(--border)"}`,
                background: featuredOnly ? "var(--amber-soft)" : "var(--bg)",
                color: featuredOnly ? "var(--amber)" : "var(--text-secondary)",
                fontSize: 12, fontWeight: featuredOnly ? 600 : 450,
                cursor: "pointer", transition: "all 0.15s ease",
                boxShadow: "2px 2px 5px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
              }}
            >
              <IconStar size={11} filled={featuredOnly} /> Featured
            </button>

            {/* Sort dropdown */}
            <div ref={sortRef} style={{ position: "relative" }}>
              <button
                onClick={() => setSortDropdownOpen((p) => !p)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "6px 12px", borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  background: "var(--bg)",
                  color: "var(--text-secondary)",
                  fontSize: 12, fontWeight: 450,
                  cursor: "pointer", transition: "all 0.15s ease",
                  boxShadow: "2px 2px 5px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--purple-medium)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; }}
              >
                Sort: {SORT_OPTIONS.find((o) => o.key === sortKey)?.label}
                <IconChevron size={10} direction={sortDropdownOpen ? "up" : "down"} />
              </button>

              {sortDropdownOpen && (
                <div
                  className="animate-scale-in"
                  style={{
                    position: "absolute", top: "calc(100% + 4px)", left: 0,
                    zIndex: 100, minWidth: 180,
                    background: "var(--bg)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    boxShadow: "var(--shadow-lg)",
                    padding: 4,
                    overflow: "hidden",
                  }}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <div key={opt.key}>
                      {/* ASC option */}
                      <button
                        onClick={() => { setSortKey(opt.key); setSortDir("asc"); setSortDropdownOpen(false); }}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          width: "100%", padding: "7px 10px",
                          border: "none", borderRadius: 6,
                          background: sortKey === opt.key && sortDir === "asc" ? "var(--purple-soft)" : "transparent",
                          color: sortKey === opt.key && sortDir === "asc" ? "var(--purple)" : "var(--text-secondary)",
                          fontSize: 12.5, fontWeight: sortKey === opt.key && sortDir === "asc" ? 600 : 450,
                          cursor: "pointer", transition: "all 0.1s",
                          textAlign: "left",
                        }}
                        onMouseEnter={(e) => {
                          if (!(sortKey === opt.key && sortDir === "asc"))
                            e.currentTarget.style.background = "var(--bg-subtle)";
                        }}
                        onMouseLeave={(e) => {
                          if (!(sortKey === opt.key && sortDir === "asc"))
                            e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <span>{opt.label}</span>
                        <span style={{ fontSize: 10, opacity: 0.7 }}>{"\u2191"} ASC</span>
                      </button>
                      {/* DESC option */}
                      <button
                        onClick={() => { setSortKey(opt.key); setSortDir("desc"); setSortDropdownOpen(false); }}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          width: "100%", padding: "7px 10px",
                          border: "none", borderRadius: 6,
                          background: sortKey === opt.key && sortDir === "desc" ? "var(--purple-soft)" : "transparent",
                          color: sortKey === opt.key && sortDir === "desc" ? "var(--purple)" : "var(--text-secondary)",
                          fontSize: 12.5, fontWeight: sortKey === opt.key && sortDir === "desc" ? 600 : 450,
                          cursor: "pointer", transition: "all 0.1s",
                          textAlign: "left",
                        }}
                        onMouseEnter={(e) => {
                          if (!(sortKey === opt.key && sortDir === "desc"))
                            e.currentTarget.style.background = "var(--bg-subtle)";
                        }}
                        onMouseLeave={(e) => {
                          if (!(sortKey === opt.key && sortDir === "desc"))
                            e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <span>{opt.label}</span>
                        <span style={{ fontSize: 10, opacity: 0.7 }}>{"\u2193"} DESC</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: View toggle */}
          <div style={{
            display: "inline-flex", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)", overflow: "hidden",
            background: "var(--bg)",
            boxShadow: "2px 2px 5px rgba(0,0,0,0.03), -1px -1px 3px rgba(255,255,255,0.7)",
          }}>
            <button
              onClick={() => setViewMode("card")}
              style={{
                padding: "7px 12px",
                border: "none",
                display: "flex", alignItems: "center", gap: 4,
                fontSize: 12, fontWeight: viewMode === "card" ? 600 : 450,
                color: viewMode === "card" ? "var(--purple)" : "var(--text-muted)",
                background: viewMode === "card" ? "var(--purple-soft)" : "transparent",
                cursor: "pointer", transition: "all 0.15s ease",
                borderRight: "1px solid var(--border)",
              }}
              title="Card View"
            >
              <IconGrid size={14} />
              <span className="hide-mobile">Cards</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              style={{
                padding: "7px 12px",
                border: "none",
                display: "flex", alignItems: "center", gap: 4,
                fontSize: 12, fontWeight: viewMode === "list" ? 600 : 450,
                color: viewMode === "list" ? "var(--purple)" : "var(--text-muted)",
                background: viewMode === "list" ? "var(--purple-soft)" : "transparent",
                cursor: "pointer", transition: "all 0.15s ease",
              }}
              title="List View"
            >
              <IconList size={14} />
              <span className="hide-mobile">List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content area */}
      {loading ? (
        /* Skeleton loading state */
        viewMode === "card" ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 16,
          }}>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div style={{
            borderRadius: "var(--radius-lg)", border: "1px solid var(--border)",
            overflow: "hidden", background: "var(--bg)",
          }}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
          </div>
        )
      ) : filteredRows.length === 0 && rows.length === 0 ? (
        /* Empty state */
        <EmptyState onAdd={handleAddCollege} />
      ) : filteredRows.length === 0 ? (
        /* No results from search/filter */
        <div className="animate-fade-in" style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "64px 24px", textAlign: "center",
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: "var(--bg-surface)",
            display: "flex", alignItems: "center", justifyContent: "center",
            marginBottom: 16, color: "var(--text-muted)",
          }}>
            <IconSearch size={24} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>
            No matches found
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)", maxWidth: 300, lineHeight: 1.6 }}>
            Try adjusting your search or filters to find what you are looking for.
          </p>
          <button
            onClick={() => { setSearchQuery(""); setStatusFilter("all"); setFeaturedOnly(false); }}
            style={{
              marginTop: 16, padding: "8px 16px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
              background: "var(--bg)", fontSize: 12, fontWeight: 500,
              color: "var(--text-secondary)", cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--purple)"; e.currentTarget.style.color = "var(--purple)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
            Clear filters
          </button>
        </div>
      ) : viewMode === "card" ? (
        /* Card view */
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          {filteredRows.map((row) => (
            <CollegeCard
              key={row.id}
              row={row}
              colIdMap={colIdMap}
              onEdit={() => openEdit(row)}
              onDelete={() => setDeleteTarget(row)}
            />
          ))}
        </div>
      ) : (
        /* List view */
        <div style={{
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border)",
          overflow: "hidden",
          background: "var(--bg)",
          boxShadow: "5px 5px 10px rgba(0,0,0,0.04), -3px -3px 8px rgba(255,255,255,0.8)",
        }}>
          {/* Table header */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 160px 100px 80px 100px",
            gap: 12,
            padding: "10px 20px",
            borderBottom: "1px solid var(--border)",
            background: "var(--bg-subtle)",
          }}>
            {["Name", "Location", "Status", "NIRF", ""].map((h) => (
              <span key={h} style={{
                fontSize: 11, fontWeight: 600, color: "var(--text-muted)",
                textTransform: "uppercase", letterSpacing: "0.5px",
              }}>
                {h}
              </span>
            ))}
          </div>

          {/* Table rows */}
          {filteredRows.map((row, i) => (
            <CollegeListRow
              key={row.id}
              row={row}
              colIdMap={colIdMap}
              index={i}
              onEdit={() => openEdit(row)}
              onDelete={() => setDeleteTarget(row)}
            />
          ))}
        </div>
      )}

      {/* Edit drawer */}
      <EditDrawer
        open={drawerOpen}
        row={editingRow}
        columns={columns}
        colIdMap={colIdMap}
        onClose={closeEdit}
        onSave={handleCellSave}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete College"
        message={`Are you sure you want to delete "${getStringValue(deleteTarget ?? { id: 0, rowOrder: 0, createdAt: "", updatedAt: "", cells: [] }, colIdMap["Name"]) || "this college"}"? This action cannot be undone.`}
        onConfirm={handleDeleteCollege}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Responsive & neumorphic styles */}
      <style>{`
        @media (max-width: 768px) {
          .hide-mobile { display: none !important; }
        }

        @media (max-width: 640px) {
          /* On small screens, make list view rows stack key info */
          /* Cards already stack via auto-fill grid */
        }

        /* Smooth view transition */
        @keyframes cardIn {
          from { opacity: 0; transform: scale(0.97) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* Remove last border in list view */
        div[style*="gridTemplateColumns"]:last-child > div:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}
