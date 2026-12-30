import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-[#64748B]">
      <Loader2 className="h-6 w-6 animate-spin text-[#0086D9]" />
      <span>{label}</span>
    </div>
  );
}
