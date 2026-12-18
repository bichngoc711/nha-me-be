import { api } from './client';

export const http = api;

export const unwrap = <T>(r: any): T =>
  (r && typeof r === 'object' && !Array.isArray(r) && 'data' in r ? r.data : r) as T;

export const toList = <T>(r: any): T[] => {
  const body: any = unwrap(r);
  if (Array.isArray(body)) return body as T[];
  const inner = body?.data ?? body?.items ?? body?.records;
  return Array.isArray(inner) ? (inner as T[]) : [];
};