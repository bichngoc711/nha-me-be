import { listChildrenOfUser } from '../api/childrenApi';
import { familyApi, familySkip } from '../api/familyApi';
import { loadRole } from '../api/roleStore';
import { getUserId } from '../api/session';

export async function resolveNextRoute(userIdArg?: string | null): Promise<string> {
  const userId = String(userIdArg ?? getUserId() ?? '');
  if (!userId) return '/auth/login';

  const role = await loadRole(userId);
  if (role === 'admin') return '/admin';

  if (role === 'relative') {
    try {
      const conn: any = await familyApi.connectionOfUser(userId);
      const status = String(conn?.status ?? 'none').toLowerCase();
      if (status === 'none' && !(await familySkip.get(userId))) return '/family/connect';
      return '/tabs/home';
    } catch {
      return '/tabs/home'; 
    }
  }

  try {
    const babies = await listChildrenOfUser(userId);
    return babies.length === 0 ? '/baby-profile/create' : '/tabs/home';
  } catch {
    return '/tabs/home';
  }
}