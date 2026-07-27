export default function StampSeal({ orNumber, date }) {
  return (
    <div
      className="animate-stamp-in pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      aria-live="polite"
    >
      <div className="flex flex-col items-center justify-center rounded-full border-[3px] border-stamp px-8 py-6 text-stamp" style={{ transform: "rotate(-9deg)" }}>
        <span className="text-xs font-bold tracking-[0.2em]">RECORDED</span>
        <span className="amount my-1 text-lg font-bold">OR {orNumber}</span>
        <span className="text-[11px] tracking-wide">{date}</span>
      </div>
    </div>
  );
}
