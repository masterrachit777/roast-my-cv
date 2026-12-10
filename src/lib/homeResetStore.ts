let resetEpoch = 0;
const listeners = new Set<() => void>();

export function triggerHomeReset(): void {
  resetEpoch += 1;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeHomeReset(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHomeResetEpoch(): number {
  return resetEpoch;
}
