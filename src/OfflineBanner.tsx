import { useOnline } from './offline';

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <p className="offline-banner" role="status">
      Vous êtes hors ligne : votre inventaire reste disponible.
    </p>
  );
}
