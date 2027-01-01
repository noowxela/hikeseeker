import { useMemo } from 'react';
import type { User } from 'firebase/auth';
import { Mountains } from '@phosphor-icons/react';
import type { HikeCard, UserDoc } from '../types';
import { HikeCardView } from '../components/HikeCard';
import { GuestBanner } from '../components/GuestBanner';

interface Props {
  catalog: HikeCard[];
  user: User | null;
  userData: UserDoc | null;
  onSignIn: () => void;
  firebaseConfigured: boolean;
  onSelectCard: (card: HikeCard) => void;
}

export function Collection({
  catalog,
  user,
  userData,
  onSignIn,
  firebaseConfigured,
  onSelectCard,
}: Props) {
  const owned = useMemo(() => {
    const ids = new Set(userData?.ownedCardIds ?? []);
    return catalog.filter((c) => ids.has(c.id));
  }, [catalog, userData]);

  return (
    <section className="hs-page">
      <h1>Your collection</h1>
      {!user && (
        <GuestBanner
          onSignIn={onSignIn}
          firebaseConfigured={firebaseConfigured}
          ownedCount={owned.length}
        />
      )}
      <div className="hs-progress">
        <span className="hs-progress__num">
          {owned.length}/{catalog.length}
        </span>
        <span className="hs-progress__label">
          {user
            ? 'cards owned · solo collection'
            : 'cards owned · guest, saved on this device'}
        </span>
      </div>
      {owned.length === 0 ? (
        <div className="hs-empty">
          <span className="hs-empty__icon" aria-hidden>
            <Mountains size={22} weight="duotone" />
          </span>
          <p className="hs-empty__title">Trail bag is empty</p>
          <p className="hs-empty__body">
            Draw today&apos;s cards on the Today tab to start collecting.
          </p>
        </div>
      ) : (
        <div className="hs-card-grid">
          {owned.map((c) => (
            <HikeCardView
              key={c.id}
              card={c}
              compact
              owned
              onSelect={() => onSelectCard(c)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
