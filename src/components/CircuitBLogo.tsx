export function CircuitBLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg width={36} height={36} viewBox="0 0 64 64" fill="none" className={`shrink-0 ${className || "w-9 h-9"}`} xmlns="http://w3.org">
      <defs>
        <linearGradient id="bagGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="14" stroke="url(#bagGrad)" strokeWidth="2.5" fill="#0B1120" />
      <path d="M20 16H34C38.4 16 42 19.1 42 23C42 26 40 28.4 37.2 29.4C40.8 30.3 43.5 33.3 43.5 37C43.5 41.4 39.7 45 35 45H20V16Z" stroke="url(#bagGrad)" strokeWidth="3" />
      <path d="M20 30H35" stroke="#00E5FF" strokeWidth="2.5" />
      <circle cx="48" cy="22" r="2.5" fill="#00E5FF" />
      <circle cx="48" cy="42" r="2.5" fill="#9333EA" />
      <path d="M42 22H46M43.5 42H46" stroke="#00E5FF" strokeWidth="2" />
    </svg>
  );
}
