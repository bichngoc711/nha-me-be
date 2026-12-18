export type RecInjection = {
  ID: string;
  vaccineID: string;
  injectionName: string;
  purpose: string;
  sequentialNumber: number;
  recommendedMonthOldBegin: number;
  recommededMonthOldEnd: number;
};
export type RecVaccine = { ID: string; vaccineName: string; purpose: string; note: string; injections: RecInjection[] };

export const parseVaccines = (list: unknown): RecVaccine[] =>
  (Array.isArray(list) ? list : []).map((v: any) => ({
    ID: String(v?.ID ?? ''),
    vaccineName: String(v?.vaccineName ?? ''),
    purpose: String(v?.purpose ?? ''),
    note: String(v?.note ?? ''),
    injections: (Array.isArray(v?.listRecommendedInjection) ? v.listRecommendedInjection : [])
      .map((i: any): RecInjection => ({
        ID: String(i?.ID ?? ''),
        vaccineID: String(v?.ID ?? ''),
        injectionName: String(i?.injectionName || v?.vaccineName || ''),
        purpose: String(i?.purpose || v?.purpose || ''),
        sequentialNumber: Number(i?.sequentialNumber) || 0,
        recommendedMonthOldBegin: Number(i?.recommendedMonthOldBegin),
        recommededMonthOldEnd: Number(i?.recommededMonthOldEnd),
      }))
      .sort((a: RecInjection, b: RecInjection) => a.sequentialNumber - b.sequentialNumber),
  }));

export const flattenInjections = (list: unknown): RecInjection[] => parseVaccines(list).flatMap((v) => v.injections);
