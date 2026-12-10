export default function SearchLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="h-16 w-full rounded-2xl bg-slate-200" />
      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="hidden lg:block w-72 shrink-0 space-y-4">
          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
        <div className="flex-1 space-y-4">
          <div className="h-8 w-64 rounded-lg bg-slate-200" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 w-full rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}
