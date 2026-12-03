interface Props {
  data: number[];
}

export function Chart({ data }: Props) {
  const max = Math.max(10, ...data) * 1.15;
  const points = data
    .map((v, i) => {
      const x = data.length > 1 ? (i / (data.length - 1)) * 600 : 300;
      const y = 145 - (v / max) * 130;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg className="chart" viewBox="0 0 600 150" preserveAspectRatio="none" aria-label="speed over time">
      <polyline
        points={points}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
