import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { getUserId } from '../api/session';
import { UpdateProfilePayload, fetchUserProfile, updateUserProfile } from '../api/userApi';
import { useMother } from '../screens/mother-profile/MotherContext'; 
import { profileToMother } from '../screens/mother-profile/profileMapper';

export function useUserProfile() {
  const { mother, setMother, role } = useMother();
  const roleRef = useRef(role);
  roleRef.current = role;
  const motherRef = useRef(mother);
  motherRef.current = mother;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqRef = useRef(0);

  const load = useCallback(async () => {
    const req = ++reqRef.current;
    const userId = getUserId();
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const p = await fetchUserProfile(userId);
      if (req === reqRef.current) setMother(profileToMother(p, motherRef.current, userId, roleRef.current));
    } catch (e) {
      if (req === reqRef.current) setError(getErrorMessage(e));
    } finally {
      if (req === reqRef.current) setLoading(false);
    }
  }, [setMother]);


  const save = useCallback(
    async (body: UpdateProfilePayload) => {
      const userId = getUserId();
      if (!userId) throw new Error('Chưa đăng nhập');
      await updateUserProfile(userId, body);
      await load();
    },
    [load],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return { loading, error, reload: load, save };
}