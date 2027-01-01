import { CloudArrowUp } from '@phosphor-icons/react';

interface Props {
  onSignIn: () => void;
  firebaseConfigured: boolean;
  /** Number of cards currently stored locally as a guest. */
  ownedCount: number;
  /** When true, show a Try as Guest action that starts today's draw. */
  showTryGuest?: boolean;
  onTryGuest?: () => void;
}

/** Guest-mode note: local progress, plus a clear try/sign-in prompt. */
export function GuestBanner({
  onSignIn,
  firebaseConfigured,
  ownedCount,
  showTryGuest,
  onTryGuest,
}: Props) {
  return (
    <div className="hs-banner hs-guest-banner" role="note">
      <CloudArrowUp size={20} weight="duotone" aria-hidden />
      <p>
        <strong>Guest mode.</strong>{' '}
        {ownedCount > 0
          ? `Your ${ownedCount} card${ownedCount === 1 ? '' : 's'} ${ownedCount === 1 ? 'is' : 'are'} saved in this browser only. `
          : 'Draw and collect without an account. Progress stays on this device. '}
        Sign in with Google to back up and sync your collection.
      </p>
      <div className="hs-guest-banner__actions">
        {showTryGuest && onTryGuest && (
          <button
            type="button"
            className="hs-btn hs-btn--primary"
            onClick={onTryGuest}
          >
            Try as Guest
          </button>
        )}
        <button
          type="button"
          className="hs-btn"
          onClick={onSignIn}
          disabled={!firebaseConfigured}
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
