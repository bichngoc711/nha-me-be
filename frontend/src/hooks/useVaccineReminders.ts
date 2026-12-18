import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { vaccineApi } from '../api/vaccineApi';
import { useBabyProfile } from '../screens/baby-profile/BabyProfileContext';
import { syncVaccineAppointments, syncVaccineReminders } from '../services/reminders';

export function useVaccineReminders() {
  const { profile } = useBabyProfile();
  const childID = (profile as any)?.id as string | undefined;
  const birth = profile?.birthDate ? new Date(profile.birthDate).getTime() : 0;
  const name = profile?.nickname;

  useFocusEffect(
    useCallback(() => {
      if (!childID || !birth) return;
      let alive = true;
      (async () => {
        const [recs, records] = await Promise.all([
          vaccineApi.recommendations().catch(() => []),
          vaccineApi.listByChild(childID).catch(() => []),
        ]);
        if (!alive) return;
        await syncVaccineAppointments(records);
        if (recs.length === 0) return;
        await syncVaccineReminders({ birth: new Date(birth), recs, records, babyName: name });
      })();
      return () => {
        alive = false;
      };
    }, [childID, birth, name]),
  );
}