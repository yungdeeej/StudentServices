const COLORS = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'At-Risk': 'bg-amber-50 text-amber-700 ring-amber-200',
  Withdrawn: 'bg-red-50 text-red-700 ring-red-200',
  Graduated: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'On Leave': 'bg-purple-50 text-purple-700 ring-purple-200',
  Dismissed: 'bg-gray-100 text-gray-600 ring-gray-200',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ring-1 ${COLORS[status] || COLORS.Active}`}>
      {status}
    </span>
  );
}
