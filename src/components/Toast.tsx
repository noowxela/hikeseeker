import { useEffect } from 'react';

interface Props {
  message: string | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ message, onDismiss, durationMs = 2800 }: Props) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(t);
  }, [message, onDismiss, durationMs]);

  return (
    <div className="hs-toast-region" role="status" aria-live="polite">
      {message && <div className="hs-toast">{message}</div>}
    </div>
  );
}
