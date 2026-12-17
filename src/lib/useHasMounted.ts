import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

// True only on the client after hydration so localStorage-backed auth state
// never triggers a server/client HTML mismatch.
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
