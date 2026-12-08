export function Wordmark({ className = "", onBand = false }: { className?: string; onBand?: boolean }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`} aria-label="Crispwit">
      <span className={onBand ? "text-on-band" : "text-primary-text"}>crisp</span>
      {/* On the petrol band the light-theme amber is too dark; the logo uses the bright amber there. */}
      <span className={onBand ? "text-[#F2A93B]" : "text-win"}>wit</span>
    </span>
  );
}
