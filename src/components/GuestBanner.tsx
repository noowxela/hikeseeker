import { CloudArrowUp } from '@phosphor-icons/react';

interface Props {
  onSignIn: () => void;
  firebaseConfigured: boolean;
  /** Number of cards currently stored locally as a guest. */
  ownedCount: number;
}

/** Subtle reminder that guest progress lives only in this browser. */
export function GuestBanner({ onSignIn, firebaseConfigured, ownedCount }: Props) {
  return (
    <div className="hs-guest-note" role="note">
      <CloudArrowUp size={18} weight="duotone" aria-hidden />
      <p>
        <strong>Guest mode.</strong>{' '}
        {ownedCount > 0
          ? `Your ${ownedCount} card${ownedCount === 1 ? '' : 's'} ${ownedCount === 1 ? 'is' : 'are'} saved in this browser only. `
          : 'Draws are saved in this browser only. '}
        Sign in with Google anytime to back up and sync your collection.
      </p>
      {firebaseConfigured && (
        <button type="button" className="hs-link-btn" onClick={onSignIn}>
          Sign in
        </button>
      )}
    </div>
  );
}
