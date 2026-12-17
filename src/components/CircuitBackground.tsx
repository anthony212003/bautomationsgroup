export function CircuitBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
      <svg className="h-full w-full" xmlns="http://w3.org">
        <defs>
          <pattern id="circuitGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#00E5FF" strokeWidth="0.5" strokeOpacity="0.25" />
            <circle cx="0" cy="0" r="2" fill="#00E5FF" />
            <path d="M 20 0 V 25 L 35 40 H 80" fill="none" stroke="#3B82F6" strokeWidth="0.8" />
            <circle cx="35" cy="40" r="2" fill="#9333EA" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#circuitGrid)" />
      </svg>
    </div>
  );
}
