import { useRouter } from 'expo-router';
 
export function useVaccineNav() {
  const router = useRouter();
  return (key: string) => {
    const [name, arg] = key.split(':');
    switch (name) {
      case 'back':
        return router.back();
      case 'vaccineDetail':
        return router.push({ pathname: '/vaccine/detail', params: { id: arg } } as any);
      case 'replaceDetail': 
        return router.replace({ pathname: '/vaccine/detail', params: { id: arg } } as any);
      case 'confirmVaccine':
        return router.push({ pathname: '/vaccine/confirm', params: { id: arg } } as any);
      case 'editVaccine':
        return router.push({ pathname: '/vaccine/edit', params: { id: arg } } as any);
      case 'vaccineTimeline':
        return router.push('/vaccine/timeline' as any);
      case 'addVaccine':
      case 'bookVaccine':
        return router.push('/vaccine/add' as any);
      case 'vaccineHome': 
        return router.replace('/tabs/vaccine' as any);
    }
  };
}
 
