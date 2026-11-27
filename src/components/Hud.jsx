export function Icon({ name }) {
  const paths = {
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    companies: "M3 7h18v14H3z M8 7V3h8v4 M3 12h18 M10 12v3h4v-3",
    questions: "M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",
    intelligence: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
    logout: "M10 4H4v16h6 M10 12h11 M17 8l4 4-4 4",
    menu: "M3 6h18 M3 12h18 M3 18h18",
    refresh: "M20 7v5h-5 M4 17v-5h5 M4 12a8 8 0 0 1 14-5l2 5 M20 12a8 8 0 0 1-14 5l-2-5",
    check: "m5 12 4 4L19 6",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2"
  };

  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Reactor({ progress }) {
  const isLogo = progress === undefined;
  return (
    <div className={progress === undefined ? "reactor" : "reactor reactor-progress"}>
      <svg viewBox="0 0 280 280" aria-hidden="true" fill="none">
        <circle className="reactor-outline" cx="140" cy="140" r="136" />
        <circle className="reactor-ticks" cx="140" cy="140" r="126" />
        <circle className="reactor-outline" cx="140" cy="140" r="114" />
        <circle className="reactor-track" cx="140" cy="140" r="102" />
        {progress !== undefined && (
          <circle className="reactor-value" cx="140" cy="140" r="102" pathLength="100"
            strokeDasharray={progress + " 100"} transform="rotate(-90 140 140)" />
        )}
        <circle className="reactor-segments" cx="140" cy="140" r="83" />
        <circle className="reactor-outline" cx="140" cy="140" r="72" />
        <circle className="reactor-outline inner" cx="140" cy="140" r="65" />
        {isLogo && (
          <g className="iris-aperture">
            {Array.from({ length: 6 }, (_, index) => (
              <path key={index} transform={`rotate(${index * 60} 140 140)`}
                d="M140 87 A53 53 0 0 1 185.9 113.5 Q162 109 148 127 L117 121 Q126 98 140 87Z" />
            ))}
            <circle className="iris-lens" cx="140" cy="140" r="11" />
          </g>
        )}
      </svg>
      {progress !== undefined && <span aria-hidden="true">{progress}%</span>}
    </div>
  );
}

export function IrisLogo() {
  return <Reactor />;
}

export function Brand() {
  return (
    <div className="brand">
      <IrisLogo />
      <div><strong>I.R.I.S.</strong><small>Interview Readiness &amp; Intelligence System</small></div>
    </div>
  );
}
