import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { getErrorMessage } from '../../../api/client';
import { loadDay } from './diaryService';
import { BabyActivity, summarize } from '../types';

export function useBabyDay(childId?: string | null) {
  const [activities, setActivities] = useState<BabyActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!childId) {
      setActivities([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setActivities(await loadDay(childId, new Date()));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const summary = useMemo(() => summarize(activities), [activities]);

  return { activities, summary, loading, error, reload: load };
}