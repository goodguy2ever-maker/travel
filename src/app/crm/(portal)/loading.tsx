export default function CrmLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-[#E9EAEC]" />
          <div className="h-4 w-72 rounded bg-[#E9EAEC]/70" />
        </div>
        <div className="h-9 w-32 rounded-lg bg-[#E9EAEC]" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-80 rounded-2xl border border-[#101D2C]/10 bg-white p-4 space-y-3"
          >
            <div className="h-4 w-28 rounded bg-[#E9EAEC]" />
            <div className="h-20 rounded-xl bg-[#FAF8F5]" />
            <div className="h-20 rounded-xl bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}
