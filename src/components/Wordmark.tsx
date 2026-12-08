export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`} aria-label="Crispwit">
      <span className="text-primary-text">crisp</span>
      <span className="text-win">wit</span>
    </span>
  );
}
