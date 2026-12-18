import { useEffect, useSyncExternalStore } from 'react';
import {
  InjectionRecommendation,
  VaccinationRecordDto,
  vaccineApi,
} from '../../api/vaccineApi';
import { Author, readAuthor, tagAuthor } from '../family/authorTag';
import { LIMITS as CONTRACT } from '../../api/contracts';
import { restorePhone } from '../../utils/phone';
import { DATE_TAG_LEN, normVnDate, readVaccineDate, tagDate } from '../../utils/vaccineDateTag';
import { syncVaccineAppointments } from '../../services/reminders';

export type VaccineStatus = 'upcoming' | 'overdue' | 'done';

export const HAS_DATE = true;

const API_STATUS = {
  done: 'done',
  upcoming: 'not started',
};

export type VaccineItem = {
  id: string;
  name: string;
  purpose?: string;
  status: VaccineStatus;
  date?: string;
  doctor?: string;
  phone?: string;
  note?: string;
  ageGroup: string;
  ageOrder: number;
  author?: Author;
};

export type VaccineInput = Partial<
  Omit<VaccineItem, 'id' | 'ageGroup' | 'ageOrder' | 'author'>
>;

export const STATUS_LABEL: Record<VaccineStatus, string> = {
  upcoming: 'Đã hẹn',
  overdue: 'Trễ hạn',
  done: 'Đã tiêm',
};

/* ───────── Ngày tháng ───────── */

const p2 = (n: number) => String(n).padStart(2, '0');

export const todayStr = () => {
  const d = new Date();

  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const parseDate = (s: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());

  if (!m) return null;

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);

  const d = new Date(year, month - 1, day);

  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }

  return d;
};

const isoToVN = (s?: string) => {
  if (!s) return undefined;

  const d = new Date(s);

  if (isNaN(d.getTime())) return undefined;

  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/* ───────── Ghép với khuyến nghị tiêm chủng ───────── */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const groupLabel = (m: number) =>
  m <= 1 ? '0 - 1 tháng tuổi' : `${m} tháng tuổi`;

let recs: InjectionRecommendation[] = [];

const findRec = (name: string) => {
  const n = norm(name);

  return recs.find((r) => {
    const k = norm(r.injectionName);

    return n.includes(k) || k.includes(n);
  });
};

/* ───────── Backend → Frontend ───────── */

const recId = (r: VaccinationRecordDto) => String(r.ID ?? r.id ?? '');

const toItem = (r: VaccinationRecordDto): VaccineItem => {
  const rec = findRec(r.name);
  const { author, text: afterAuthor } = readAuthor(r.note);
  const { date: taggedDate, text: noteText } = readVaccineDate(afterAuthor);

  const date = HAS_DATE
    ? taggedDate ?? isoToVN(r.injectionDate)
    : undefined;

  const d = date ? parseDate(date) : null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const status: VaccineStatus =
    r.status === API_STATUS.done
      ? 'done'
      : d && d < today
        ? 'overdue'
        : 'upcoming';

  return {
    id: recId(r),
    name: r.name,
    purpose: r.purpose || undefined,
    status,
    date,
    doctor: r.vaccinatorName || undefined,
    phone: Number(r.medicalContactPhoneNumber) ? restorePhone(r.medicalContactPhoneNumber) : undefined,
    note: noteText || undefined,
    author,
    ageGroup: rec
      ? groupLabel(rec.recommendedMonthOldBegin)
      : 'Khác',
    ageOrder: rec
      ? rec.recommendedMonthOldBegin
      : 999,
  };
};

/* ───────── Kiểm tra theo cột CSDL của backend ───────── */

const LIMITS = {
  name: CONTRACT.vaccine.name,
  purpose: CONTRACT.vaccine.purpose,
  doctor: CONTRACT.vaccine.vaccinatorName,
  note: CONTRACT.vaccine.note,
} as const;

export const validateVaccine = (v: VaccineInput, noteTagLen = 0) => {
  const over = (label: string, val: string | undefined, max: number) => {
    if (val !== undefined && val.trim().length > max) {
      throw new Error(`${label} tối đa ${max} ký tự (hiện ${val.trim().length}).`);
    }
  };
  over('Tên vắc xin', v.name, LIMITS.name);
  over('Phòng bệnh', v.purpose, LIMITS.purpose);
  over('Tên bác sĩ / điều dưỡng', v.doctor, LIMITS.doctor);
  if (v.note !== undefined && v.note.trim().length + noteTagLen > LIMITS.note) {
    throw new Error(`Ghi chú tối đa ${LIMITS.note - noteTagLen} ký tự (hiện ${v.note.trim().length}).`);
  }
  if (v.phone?.trim() && !/^\d{8,15}$/.test(v.phone.replace(/[\s.\-]/g, ''))) {
    throw new Error('Số điện thoại cơ sở y tế chỉ gồm chữ số (8–15 số).');
  }
};

const friendlyError = (e: unknown): Error =>
  e instanceof Error ? e : new Error(String(e ?? '') || 'Không lưu được');

/* ───────── Frontend → Backend ───────── */

const toBody = (v: VaccineInput) => {
  const b: Record<string, unknown> = {};

  if (v.name !== undefined) {
    b.name = v.name.trim();
  }

  if (v.purpose !== undefined) {
    b.purpose = v.purpose.trim();
  }

  if (v.status !== undefined) {
    b.status =
      v.status === 'done'
        ? API_STATUS.done
        : API_STATUS.upcoming;
  }

  if (v.doctor !== undefined) {
    b.vaccinatorName = v.doctor.trim();
  }

  if (v.phone !== undefined) {
    b.medicalContactPhoneNumber = v.phone.replace(/[\s.\-]/g, '') || '0';
  }

  if (v.note !== undefined) {
    b.note = v.note.trim();
  }

  return b;
};

const composeNote = (text: string, date?: string, author?: Author) => {
  let s = text;
  const nd = normVnDate(date);

  if (nd) s = tagDate(s, nd);
  if (author) s = tagAuthor(s, author);

  if (s.length > LIMITS.note) {
    throw new Error(`Ghi chú kèm ngày hẹn tối đa ${LIMITS.note} ký tự (hiện ${s.length}). Mẹ rút gọn ghi chú nhé.`);
  }

  return s;
};

/* ───────── Store ───────── */

type State = {
  items: VaccineItem[];
  loading: boolean;
  error: string | null;
};

let state: State = {
  items: [],
  loading: false,
  error: null,
};

let childID: string | null = null;

let loadSeq = 0;

const subs = new Set<() => void>();

const setState = (p: Partial<State>) => {
  state = {
    ...state,
    ...p,
  };

  subs.forEach((f) => f());
};

const needChild = () => {
  if (!childID) {
    throw new Error('Chưa chọn hồ sơ bé');
  }

  return childID;
};

export const vaccineStore = {
  getState: () => state,

  subscribe: (f: () => void) => {
    subs.add(f);

    return () => subs.delete(f);
  },

  load: async (id: string) => {
    const seq = ++loadSeq;
    const changed = childID !== id;

    childID = id;

    setState({
      loading: true,
      error: null,
      items: changed ? [] : state.items,
    });

    try {
      const [records, r] = await Promise.all([
        vaccineApi.listByChild(id),

        recs.length
          ? Promise.resolve(recs)
          : vaccineApi
              .recommendations()
              .catch(() => [] as InjectionRecommendation[]),
      ]);

      if (seq !== loadSeq) return;

      recs = r;

      setState({
        items: records.map(toItem),
        loading: false,
      });

      syncVaccineAppointments(records).catch(() => {});
    } catch (e) {
      if (seq !== loadSeq) return;

      setState({
        loading: false,
        error:
          e instanceof Error
            ? e.message
            : 'Không tải được dữ liệu',
      });
    }
  },

  reload: () =>
    childID
      ? vaccineStore.load(childID)
      : Promise.resolve(),

  add: async (v: VaccineInput, author?: Author) => {
    validateVaccine(
      v,
      (author ? tagAuthor('', author).length + 1 : 0) + (v.date ? DATE_TAG_LEN : 0),
    );
    const body: Record<string, unknown> = {
      status: API_STATUS.upcoming,
      medicalContactPhoneNumber: '0',
      note: '',
      ...toBody(v),
      childID: needChild(),
    };
    body.note = composeNote(String(body.note ?? ''), v.date, author);

    try {
      await vaccineApi.create(body);
    } catch (e) {
      throw friendlyError(e);
    }

    await vaccineStore.reload();
  },

  update: async (id: string, v: VaccineInput) => {
    const cur = state.items.find((x) => x.id === id);
    const nextDate = v.date !== undefined ? v.date : cur?.date;
    validateVaccine(
      v,
      (cur?.author ? tagAuthor('', cur.author).length + 1 : 0) + (nextDate ? DATE_TAG_LEN : 0),
    );
    const body = toBody(v);
    if (body.note !== undefined || v.date !== undefined) {
      const text = body.note !== undefined ? String(body.note) : cur?.note ?? '';
      body.note = composeNote(text, nextDate, cur?.author);
    }
    try {
      await vaccineApi.update(id, body, needChild());
    } catch (e) {
      throw friendlyError(e);
    }

    await vaccineStore.reload();
  },

  remove: async (id: string) => {
    await vaccineApi.remove(id, needChild());

    await vaccineStore.reload();
  },
};

/* ───────── Hooks ───────── */

export const useVaccineState = () =>
  useSyncExternalStore(
    vaccineStore.subscribe,
    vaccineStore.getState,
    vaccineStore.getState,
  );

export const useVaccines = () => useVaccineState().items;

export const useLoadVaccines = (id?: string) => {
  useEffect(() => {
    if (id) {
      vaccineStore.load(id);
    }
  }, [id]);
};

/* ───────── Nhóm mũi tiêm theo tuổi ───────── */

export const groupItems = (items: VaccineItem[]) => {
  const m = new Map<
    string,
    {
      label: string;
      order: number;
      items: VaccineItem[];
    }
  >();

  items.forEach((v) => {
    const g = m.get(v.ageGroup) ?? {
      label: v.ageGroup,
      order: v.ageOrder,
      items: [],
    };

    g.items.push(v);
    m.set(v.ageGroup, g);
  });

  return [...m.values()].sort(
    (a, b) => a.order - b.order,
  );
};

/* ───────── Thống kê ───────── */

export const summarize = (items: VaccineItem[]) => {
  const done = items.filter(
    (v) => v.status === 'done',
  ).length;

  const upcoming = items.filter(
    (v) => v.status === 'upcoming',
  ).length;

  const overdue = items.filter(
    (v) => v.status === 'overdue',
  ).length;

  const total = items.length;

  return {
    done,
    upcoming,
    overdue,
    total,
    progress: total
      ? Math.round((done / total) * 100)
      : 0,
  };
};

/* ───────── Bộ lọc ───────── */

export type RangeKey = 'all' | 'month' | '3m' | 'custom';

export type Filters = {
  status: VaccineStatus[];
  range: RangeKey;
  from: string;
  to: string;
};

export const DEFAULT_FILTERS: Filters = {
  status: [],
  range: 'all',
  from: '',
  to: '',
};

export const countFilters = (f: Filters) =>
  f.status.length + (f.range !== 'all' ? 1 : 0);

export const applyFilters = (
  items: VaccineItem[],
  f: Filters,
) =>
  items.filter((v) => {
    if (
      f.status.length &&
      !f.status.includes(v.status)
    ) {
      return false;
    }

    const d = v.date ? parseDate(v.date) : null;

    if (!d) return true;

    const now = new Date();

    if (f.range === 'month') {
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    }

    if (f.range === '3m') {
      const end = new Date(now);
      end.setMonth(end.getMonth() + 3);

      return d >= now && d <= end;
    }

    if (f.range === 'custom') {
      const a = parseDate(f.from);
      const b = parseDate(f.to);

      if (a && d < a) return false;
      if (b && d > b) return false;
    }

    return true;
  });