export default function Spinner({ label = "Yükleniyor" }) {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center">
      <span className="size-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
