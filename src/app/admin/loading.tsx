export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-lg bg-[#E9EAEC]" />
          <div className="h-4 w-80 rounded bg-[#E9EAEC]/70" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-[#E9EAEC]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-2xl bg-white border border-[#101D2C]/10 p-5" />
        <div className="h-28 rounded-2xl bg-white border border-[#101D2C]/10 p-5" />
        <div className="h-28 rounded-2xl bg-white border border-[#101D2C]/10 p-5" />
        <div className="h-28 rounded-2xl bg-white border border-[#101D2C]/10 p-5" />
      </div>

      <div className="h-72 rounded-2xl bg-white border border-[#101D2C]/10 p-6" />
    </div>
  );
}
