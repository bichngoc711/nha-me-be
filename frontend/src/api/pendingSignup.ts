let pending: { userId: string; username: string; password: string } | null = null;

export const pendingSignup = {
  set(userId: string, username: string, password: string) {
    pending = { userId: String(userId), username, password };
  },
  take(userId: string) {
    if (!pending || pending.userId !== String(userId)) return null;
    const p = pending;
    pending = null;
    return p;
  },
  clear() {
    pending = null;
  },
};
