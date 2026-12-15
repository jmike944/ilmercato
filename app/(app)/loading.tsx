export default function Cargando() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Cargando">
      <div className="h-[72px] w-72 animate-pulse rounded-2xl bg-muted" />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="h-64 animate-pulse rounded-[20px] bg-muted" />
        <div className="h-64 animate-pulse rounded-[20px] bg-muted" />
      </div>
    </div>
  );
}
