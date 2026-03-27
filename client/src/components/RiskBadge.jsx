const COLORS = {
  low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  high: 'bg-orange-50 text-orange-700 ring-orange-200',
  critical: 'bg-red-50 text-red-700 ring-red-200',
};

export default function RiskBadge({ level }) {
  if (!level || level === 'low') return null;
  return (
    <span className={`badge ring-1 ${COLORS[level] || COLORS.low}`}>
      {level.charAt(0).toUpperCase() + level.slice(1)}
    </span>
  );
}
