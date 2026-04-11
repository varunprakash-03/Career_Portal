export default function Loading() {
  return (
    <div style={{ minHeight: "100vh", background: "#0B0B1A" }}>
      {/* Nav skeleton */}
      <div style={{ height: 64, background: "transparent" }} />

      {/* Hero skeleton */}
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          padding: "120px 24px 80px",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", width: "100%" }}>
          {/* Badge */}
          <div
            className="skeleton"
            style={{
              width: 260,
              height: 32,
              borderRadius: 999,
              marginBottom: 32,
              background: "rgba(255,255,255,0.05)",
            }}
          />
          {/* Heading */}
          <div
            className="skeleton"
            style={{
              width: "60%",
              maxWidth: 500,
              height: 48,
              borderRadius: 12,
              marginBottom: 16,
              background: "rgba(255,255,255,0.05)",
            }}
          />
          <div
            className="skeleton"
            style={{
              width: "50%",
              maxWidth: 400,
              height: 48,
              borderRadius: 12,
              marginBottom: 24,
              background: "rgba(255,255,255,0.05)",
            }}
          />
          {/* Description */}
          <div
            className="skeleton"
            style={{
              width: "40%",
              maxWidth: 360,
              height: 16,
              borderRadius: 8,
              marginBottom: 8,
              background: "rgba(255,255,255,0.05)",
            }}
          />
          <div
            className="skeleton"
            style={{
              width: "35%",
              maxWidth: 300,
              height: 16,
              borderRadius: 8,
              marginBottom: 40,
              background: "rgba(255,255,255,0.05)",
            }}
          />
          {/* CTAs */}
          <div style={{ display: "flex", gap: 16, marginBottom: 56 }}>
            <div
              className="skeleton"
              style={{
                width: 200,
                height: 48,
                borderRadius: 999,
                background: "rgba(255,107,53,0.15)",
              }}
            />
            <div
              className="skeleton"
              style={{
                width: 160,
                height: 48,
                borderRadius: 999,
                background: "rgba(255,255,255,0.05)",
              }}
            />
          </div>
          {/* Stats */}
          <div style={{ display: "flex", gap: 48 }}>
            {[80, 60, 60].map((w, i) => (
              <div key={i}>
                <div
                  className="skeleton"
                  style={{
                    width: w,
                    height: 32,
                    borderRadius: 8,
                    marginBottom: 8,
                    background: "rgba(255,255,255,0.05)",
                  }}
                />
                <div
                  className="skeleton"
                  style={{
                    width: w + 20,
                    height: 12,
                    borderRadius: 6,
                    background: "rgba(255,255,255,0.03)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* College grid skeleton (light bg) */}
      <div style={{ background: "#fff", padding: "80px 24px 96px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div
              className="skeleton"
              style={{
                width: 80,
                height: 14,
                borderRadius: 6,
                margin: "0 auto 12px",
              }}
            />
            <div
              className="skeleton"
              style={{
                width: 260,
                height: 32,
                borderRadius: 10,
                margin: "0 auto",
              }}
            />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: 24,
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: "1px solid #f0f0f0",
                }}
              >
                <div
                  className="skeleton"
                  style={{ width: "100%", paddingTop: "56.25%" }}
                />
                <div style={{ padding: "16px 18px 18px" }}>
                  <div
                    className="skeleton"
                    style={{
                      width: "75%",
                      height: 16,
                      borderRadius: 6,
                      marginBottom: 8,
                    }}
                  />
                  <div
                    className="skeleton"
                    style={{
                      width: "50%",
                      height: 12,
                      borderRadius: 6,
                      marginBottom: 12,
                    }}
                  />
                  <div style={{ display: "flex", gap: 6 }}>
                    <div
                      className="skeleton"
                      style={{ width: 70, height: 22, borderRadius: 20 }}
                    />
                    <div
                      className="skeleton"
                      style={{ width: 55, height: 22, borderRadius: 20 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
