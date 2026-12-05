import type {
  DatasetListResponse,
  FrameAnalysis,
  HealthResponse,
  LayoutResponse,
  MLAnalysisResponse,
  OrthoticDesignResponse,
  RecordingSummary,
  StepAnalysisResponse,
  TimeSeriesResponse,
  ValidationResponse,
} from '../types/research';

/**
 * Resolves the API base URL:
 * 1. Explicit `?api=http://host:port` query parameter
 * 2. `VITE_API_BASE_URL` env override
 * 3. Empty string (`""`) so relative `/api/...` uses Vite dev proxy or same-origin FastAPI
 */
export function resolveApiBase(): string {
  if (typeof window !== 'undefined') {
    const fromQuery = new URLSearchParams(window.location.search).get('api');
    if (fromQuery) return fromQuery.replace(/\/$/, '');
  }
  const envBase = import.meta.env?.VITE_API_BASE_URL as string | undefined;
  if (envBase) return envBase.replace(/\/$/, '');
  return '';
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function fetchJson<T>(path: string, timeoutMs = 12000): Promise<T> {
  const base = resolveApiBase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, { signal: controller.signal });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError('Request timed out while contacting Plantorix API.', 408);
    }
    throw new ApiError(
      'Cannot reach Plantorix FastAPI backend. Start uvicorn backend.main:app --reload in Ortho Sense AI.',
      0
    );
  }
  clearTimeout(timer);

  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const body = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
      if (typeof body.detail === 'string') {
        detail = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        detail = body.detail[0].msg;
      }
    } catch {
      // Preserve HTTP status detail
    }
    throw new ApiError(detail, response.status);
  }

  return (await response.json()) as T;
}

export const plantorixApi = {
  getHealth: () => fetchJson<HealthResponse>('/api/health', 5000),

  listDatasets: (participant?: string, side?: 'L' | 'R') => {
    const params = new URLSearchParams();
    if (participant) params.set('participant', participant);
    if (side) params.set('side', side);
    const qs = params.toString();
    return fetchJson<DatasetListResponse>(`/api/datasets${qs ? `?${qs}` : ''}`);
  },

  getMLAnalysis: (datasetId: string) =>
    fetchJson<MLAnalysisResponse>(
      `/api/ml/${encodeURIComponent(datasetId)}`
    ),

  getSummary: (datasetId: string) =>
    fetchJson<RecordingSummary>(`/api/datasets/${encodeURIComponent(datasetId)}/summary`),

  getFrame: (datasetId: string, frameIndex: number) =>
    fetchJson<FrameAnalysis>(
      `/api/datasets/${encodeURIComponent(datasetId)}/frame/${frameIndex}`
    ),

  getTimeseries: (datasetId: string, sensor?: number) => {
    const qs = sensor !== undefined ? `?sensor=${sensor}` : '';
    return fetchJson<TimeSeriesResponse>(
      `/api/datasets/${encodeURIComponent(datasetId)}/timeseries${qs}`
    );
  },

  getValidation: (datasetId: string) =>
    fetchJson<ValidationResponse>(`/api/datasets/${encodeURIComponent(datasetId)}/validation`),

  getSteps: (datasetId: string) =>
    fetchJson<StepAnalysisResponse>(`/api/datasets/${encodeURIComponent(datasetId)}/steps`),

  getLayout: (side: 'L' | 'R') => fetchJson<LayoutResponse>(`/api/layout/${side}`),

  getOrthoticDesign: (
    datasetId: string,
    params: { topPercent: number; depthMm: number; baseMm: number }
  ) => {
    const qs = new URLSearchParams({
      top_percent: String(params.topPercent),
      depth_mm: String(params.depthMm),
      base_mm: String(params.baseMm),
    });
    return fetchJson<OrthoticDesignResponse>(
      `/api/datasets/${encodeURIComponent(datasetId)}/orthotic?${qs.toString()}`
    );
  },

  getOrthoticStlUrl: (
    datasetId: string,
    params: { topPercent: number; depthMm: number; baseMm: number }
  ) => {
    const base = resolveApiBase();
    const qs = new URLSearchParams({
      top_percent: String(params.topPercent),
      depth_mm: String(params.depthMm),
      base_mm: String(params.baseMm),
    });
    return `${base}/api/datasets/${encodeURIComponent(datasetId)}/orthotic.stl?${qs.toString()}`;
  },

  async downloadOrthoticStl(
    datasetId: string,
    params: { topPercent: number; depthMm: number; baseMm: number }
  ): Promise<{ filename: string; byteLength: number }> {
    const url = this.getOrthoticStlUrl(datasetId, params);
    const response = await fetch(url);
    if (!response.ok) {
      let detail = `${response.status} ${response.statusText}`;
      try {
        const body = (await response.json()) as { detail?: string };
        if (typeof body.detail === 'string') detail = body.detail;
      } catch {
        // Keep status message
      }
      throw new ApiError(detail, response.status);
    }
    const blob = await response.blob();
    const disposition = response.headers.get('Content-Disposition') ?? '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename =
      match?.[1] ??
      `plantorix_${datasetId}_demo_top${params.topPercent}_d${params.depthMm}.stl`;

    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = objectUrl;
    anchor.download = filename;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);

    return { filename, byteLength: blob.size };
  },
};
