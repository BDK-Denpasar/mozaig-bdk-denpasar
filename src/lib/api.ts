import type {
  AreaCode,
  AreaDefinition,
  AreaSummaryMetric,
  DashboardPayload,
  IndicatorStatus,
  IndicatorWithAssessment,
  LoginOption,
  LoginTargetCode,
  MilestoneRecord,
  PinAccountSummary,
  QuarterCode,
  QuarterFilter,
  QuarterlyReportDetail,
  QuarterlyReportRow,
  QuarterRecord,
  QuarterStatus,
  ReminderRecord,
  SessionUser,
  SettingsPayload,
  ValidationStatus,
  WbbmRequirement,
  WbbmReqStatus,
} from '../types/mozaig';

// Hold Bearer token strictly in JavaScript memory (never in localStorage/sessionStorage)
let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  let payload: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await res.json();
  }

  if (!res.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : `Permintaan gagal (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return payload as T;
}

export const mozaigApi = {
  getLoginOptions: () => requestJson<{ options: LoginOption[] }>('/api/login-options'),

  login: (body: { areaCode: LoginTargetCode; fullName: string; pin: string }) =>
    requestJson<{ token: string; user: SessionUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: () =>
    requestJson<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  getDashboard: (quarter: QuarterFilter) =>
    requestJson<DashboardPayload>(`/api/dashboard?quarter=${encodeURIComponent(quarter)}`),

  updateWbbmRequirement: (
    id: string,
    body: { status: WbbmReqStatus; currentValue: string; note: string }
  ) =>
    requestJson<{ requirement: WbbmRequirement }>(
      `/api/wbbm-requirements/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      }
    ),

  getAreaAssessments: (areaCode: AreaCode, quarter: QuarterCode) =>
    requestJson<{
      area: AreaDefinition;
      summary: AreaSummaryMetric;
      quarterCode: QuarterCode;
      overallTotals: DashboardPayload['totals'];
      indicators: IndicatorWithAssessment[];
    }>(
      `/api/areas/${encodeURIComponent(areaCode)}/assessments?quarter=${encodeURIComponent(quarter)}`
    ),

  saveAssessment: (body: {
    indicatorId: string;
    quarterCode: QuarterCode;
    status: IndicatorStatus;
    score: number;
    reformScore: number;
    evidenceNote: string;
    followUpNote: string;
  }) =>
    requestJson<{
      saved: { id: number; updatedAt: string; validationStatus: ValidationStatus };
      summary: AreaSummaryMetric;
      overallTotals: DashboardPayload['totals'];
    }>('/api/assessments', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  saveAssessmentsBatch: (
    items: Array<{
      indicatorId: string;
      quarterCode: QuarterCode;
      status: IndicatorStatus;
      score: number;
      reformScore: number;
      evidenceNote: string;
      followUpNote: string;
    }>
  ) =>
    requestJson<{ ok: boolean; count: number }>('/api/assessments/batch', {
      method: 'PUT',
      body: JSON.stringify({ items }),
    }),

  validateAssessment: (
    assessmentId: number,
    body: { validationStatus: ValidationStatus; validatorNote: string }
  ) =>
    requestJson<{ ok: boolean }>(`/api/assessments/${assessmentId}/validate`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  getSchedule: () =>
    requestJson<{
      quarters: QuarterRecord[];
      milestones: MilestoneRecord[];
      reminders: ReminderRecord[];
    }>('/api/schedule'),

  updateQuarter: (
    code: QuarterCode,
    body: { status?: QuarterStatus; deadlineDate?: string }
  ) =>
    requestJson<{ quarters: QuarterRecord[] }>(`/api/quarters/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  updateMilestone: (
    id: number,
    body: {
      scheduleDate?: string;
      pic?: string;
      status?: QuarterStatus;
      quarterCode?: QuarterCode;
    }
  ) =>
    requestJson<{ milestone: MilestoneRecord }>(`/api/milestones/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  createReminder: (body: {
    quarterCode: QuarterCode;
    targetArea: string;
    remindDate: string;
    messageText: string;
  }) =>
    requestJson<{ reminder: ReminderRecord }>('/api/reminders', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteReminder: (id: number) =>
    requestJson<{ ok: boolean }>(`/api/reminders/${id}`, {
      method: 'DELETE',
    }),

  getQuarterlyReports: () =>
    requestJson<{ reports: QuarterlyReportRow[] }>('/api/reports/quarterly'),

  getQuarterlyReportDetail: (quarterCode: QuarterCode) =>
    requestJson<QuarterlyReportDetail>(
      `/api/reports/quarterly/${encodeURIComponent(quarterCode)}`
    ),

  getSettings: () => requestJson<SettingsPayload>('/api/settings'),

  getWeightsInfo: () =>
    requestJson<{
      areas: AreaDefinition[];
      weightHasil: number;
      hasilMode: 'auto' | 'manual';
      formulaNote: string;
    }>('/api/weights-info'),

  updatePin: (body: { code: LoginTargetCode; newPin: string }) =>
    requestJson<{ ok: boolean; pins: PinAccountSummary[] }>('/api/settings/pins', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  updateWeights: (body: {
    areas: Array<{ code: AreaCode; weightPengungkit: number; weightReform: number }>;
    weightHasil: number;
    hasilMode: 'auto' | 'manual';
    quarters?: Array<{
      code: QuarterCode;
      manualHasilBersih: number;
      manualHasilLayanan: number;
    }>;
  }) =>
    requestJson<{ ok: boolean; settings: SettingsPayload }>('/api/settings/weights', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  resetWeights: () =>
    requestJson<{ ok: boolean; settings: SettingsPayload }>('/api/settings/weights/reset', {
      method: 'POST',
    }),
};
