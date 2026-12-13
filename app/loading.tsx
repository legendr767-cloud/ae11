export default function Loading() {
  return <div aria-busy="true" className="grid animate-pulse grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/3] rounded-xl bg-soft" />)}</div>;
}
