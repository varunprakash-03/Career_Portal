export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <div className="h-14 border-b border-zinc-100" />

      {/* Hero */}
      <div className="pt-16 pb-20 text-center">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <div className="skeleton h-6 w-52 mx-auto rounded-full mb-8" />
          <div className="skeleton h-11 w-72 mx-auto rounded-xl mb-3" />
          <div className="skeleton h-11 w-56 mx-auto rounded-xl mb-6" />
          <div className="skeleton h-4 w-64 mx-auto rounded-md mb-2" />
          <div className="skeleton h-4 w-48 mx-auto rounded-md mb-12" />
          <div className="flex items-center justify-center gap-10 sm:gap-16">
            {[14, 12, 10].map((w, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="skeleton h-8 rounded-lg" style={{ width: `${w * 4}px` }} />
                <div className="skeleton h-3 w-10 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-24">
        <div className="skeleton h-4 w-28 rounded-md mb-7" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-zinc-100" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
              <div className="skeleton w-full" style={{ paddingTop: "56.25%" }} />
              <div className="p-5 space-y-3">
                <div className="flex gap-1.5">
                  <div className="skeleton h-5 w-20 rounded-md" />
                  <div className="skeleton h-5 w-16 rounded-md" />
                </div>
                <div className="skeleton h-4 w-3/4 rounded-md" />
                <div className="skeleton h-3 w-2/5 rounded-md" />
                <div className="space-y-1.5">
                  <div className="skeleton h-3 w-full rounded-md" />
                  <div className="skeleton h-3 w-5/6 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
