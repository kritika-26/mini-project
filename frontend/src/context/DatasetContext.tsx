import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { OFFLINE_SAMPLE_RECORDINGS } from '../data/placeholderData';
import { plantorixApi } from '../services/plantorixApi';
import type { HealthResponse, RecordingItem } from '../types/research';

export type ApiConnectionStatus = 'checking' | 'connected' | 'offline';

interface DatasetContextValue {
  status: ApiConnectionStatus;
  health: HealthResponse | null;
  errorMessage: string | null;
  recordings: RecordingItem[];
  participants: string[];
  selectedDatasetId: string;
  setSelectedDatasetId: (id: string) => void;
  selectedRecording: RecordingItem | null;
  refreshConnection: () => Promise<void>;
}

const DatasetContext = createContext<DatasetContextValue | null>(null);

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ApiConnectionStatus>('checking');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<RecordingItem[]>(OFFLINE_SAMPLE_RECORDINGS);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    OFFLINE_SAMPLE_RECORDINGS[0].dataset_id
  );

  const refreshConnection = useCallback(async () => {
    setStatus('checking');
    setErrorMessage(null);

    try {
      const [healthRes, datasetRes] = await Promise.all([
        plantorixApi.getHealth(),
        plantorixApi.listDatasets(),
      ]);

      setHealth(healthRes);

      if (datasetRes.recordings.length > 0) {
        setRecordings(datasetRes.recordings);
        setSelectedDatasetId((current) => {
          const existsInLive = datasetRes.recordings.some((r) => r.dataset_id === current);
          if (existsInLive) return current;
          const preferred = datasetRes.recordings.find((r) => r.dataset_id === 'P15_M3.I_L');
          return preferred ? preferred.dataset_id : datasetRes.recordings[0].dataset_id;
        });
      } else {
        setRecordings(OFFLINE_SAMPLE_RECORDINGS);
      }
      setStatus('connected');
    } catch (err) {
      setHealth(null);
      setRecordings(OFFLINE_SAMPLE_RECORDINGS);
      setSelectedDatasetId((current) =>
        OFFLINE_SAMPLE_RECORDINGS.some((r) => r.dataset_id === current)
          ? current
          : OFFLINE_SAMPLE_RECORDINGS[0].dataset_id
      );
      setErrorMessage(err instanceof Error ? err.message : 'Backend unavailable');
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    void refreshConnection();
  }, [refreshConnection]);

  const participants = useMemo(() => {
    const set = new Set(recordings.map((r) => r.participant));
    return Array.from(set);
  }, [recordings]);

  const selectedRecording = useMemo(
    () => recordings.find((r) => r.dataset_id === selectedDatasetId) ?? recordings[0] ?? null,
    [recordings, selectedDatasetId]
  );

  const value: DatasetContextValue = {
    status,
    health,
    errorMessage,
    recordings,
    participants,
    selectedDatasetId,
    setSelectedDatasetId,
    selectedRecording,
    refreshConnection,
  };

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDatasetContext(): DatasetContextValue {
  const ctx = useContext(DatasetContext);
  if (!ctx) {
    throw new Error('useDatasetContext must be used inside DatasetProvider');
  }
  return ctx;
}
