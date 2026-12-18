import { growthApi } from '../../api/growthApi';
import { vaccineApi } from '../../api/vaccineApi';
import { isOnline } from './network';

export async function prefetchReference() {
  if (!(await isOnline())) return;
  await Promise.allSettled([
    growthApi.whoReferences('male'), 
    growthApi.whoReferences('female'),
    vaccineApi.recommendations(),
  ]);
}