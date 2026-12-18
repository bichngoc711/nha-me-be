type Kind = 'outbox' | 'synced';
type Listener = (kind: Kind) => void;

const listeners = new Set<Listener>();

export const offlineEvents = {
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  emit(kind: Kind) {
    listeners.forEach((l) => l(kind));
  },
};