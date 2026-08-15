export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-paper-texture">
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-gold/20 border-t-cinnabar" style={{ borderWidth: "3px" }} />
        </div>
        <p className="text-sm text-ink-light" style={{ fontFamily: "var(--font-display)" }}>
          加载中... Loading...
        </p>
      </div>
    </div>
  );
}
