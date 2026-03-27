import { CheckCircle2, Clock, XCircle } from 'lucide-react';

export default function EmailStatusChip({ sent, sentAt }) {
  if (sent) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full" title={sentAt ? `Sent: ${new Date(sentAt).toLocaleString()}` : ''}>
        <CheckCircle2 className="w-3 h-3" /> Sent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
      <Clock className="w-3 h-3" /> Pending
    </span>
  );
}
