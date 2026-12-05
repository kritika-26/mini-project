/**
 * TypeScript interfaces matching the Plantorix / Ortho Sense AI FastAPI
 * schemas in backend/schemas/models.py.
 */

export interface HealthResponse {
  status: 'ok' | 'degraded' | string;
  api_version: string;
  dataset_dir_found: boolean;
  recordings_found: number;
  message: string;
}

export interface RecordingItem {
  dataset_id: string;
  participant: string;
  take: string;
  side: 'L' | 'R' | string;
  filename: string;
  known_issue: string | null;
}

export interface DatasetListResponse {
  count: number;
  recordings: RecordingItem[];
}

export interface RecordingSummary {
  dataset_id: string;
  participant: string;
  take: string;
  side: 'L' | 'R' | string;
  filename: string;
  frame_count: number;
  column_count: number;
  sensor_count: number;
  sensor_columns: string[];
  available_columns: string[];
  missing_values: number;
  has_sump: boolean;
  value_min: number;
  value_max: number;
  value_label: string;
  sensor_layout_verified: boolean;
  known_issue: string | null;
}

export interface FrameAnalysis {
  dataset_id: string;
  frame_index: number;
  frame_count: number;
  values: number[];
  mean: number;
  max: number;
  max_sensor_index: number;
  min: number;
  min_sensor_index: number;
  total: number;
  above_average_sensors: number[];
  value_label: string;
  sensor_layout_verified: boolean;
  note: string;
}

export interface TimeSeriesResponse {
  dataset_id: string;
  frame_count: number;
  frames: number[];
  calculated_sum: number[];
  sump: number[] | null;
  frame_max: number[];
  frame_mean: number[];
  value_label: string;
  sensor_index: number | null;
  sensor_series: number[] | null;
}

export interface SumPCheck {
  available: boolean;
  matches_exactly: boolean | null;
  max_abs_difference: number | null;
  mean_abs_difference: number | null;
  frames_with_difference: number | null;
}

export interface ValidationResponse {
  dataset_id: string;
  rows: number;
  columns: number;
  sensor_channels: number;
  missing_values: number;
  available_columns: string[];
  sump_check: SumPCheck;
  warnings: string[];
}

export interface SensorPosition {
  csv_index: number;
  label: number;
  x: number;
  y: number;
}

export interface EvidenceTest {
  spearman_rho: number;
  best_of_3000_shuffles: number;
}

export interface LayoutEvidence {
  steps_used: number;
  loaded_frames_used: number;
  heel_to_toe_timing: EvidenceTest;
  neighbour_similarity: EvidenceTest;
}

export interface LayoutResponse {
  side: 'L' | 'R' | string;
  status: string;
  mapping: string;
  method: string;
  limits: string;
  width: number;
  height: number;
  radius: number;
  sensors: SensorPosition[];
  evidence: LayoutEvidence;
}

export interface DesignParameters {
  top_percent: number;
  relief_depth_mm: number;
  base_thickness_mm: number;
  peak_definition: string;
  values_are_demonstration_only: boolean;
}

export interface DesignDimensions {
  length: number;
  width: number;
  thickness: number;
}

export interface DesignZone {
  id: string;
  sensor_indices: number[];
  peak_value: number;
  centre_x_mm: number;
  centre_y_mm: number;
  position_along_insole: string;
}

export interface DesignSensor {
  csv_index: number;
  label: number;
  x_mm: number;
  y_mm: number;
  peak_value: number;
  selected: boolean;
  zone: string | null;
}

export interface OrthoticDesignResponse {
  dataset_id: string;
  side: string;
  parameters: DesignParameters;
  dimensions_mm: DesignDimensions;
  scale_basis: string;
  pocket_radius_mm: number;
  selected_count: number;
  zones: DesignZone[];
  sensors: DesignSensor[];
  outline_mm: [number, number][];
  warnings: string[];
  disclaimer: string;
}

export interface StepInfo {
  step: number;
  start_frame: number;
  end_frame: number;
  frames: number;
  complete: boolean;
  peak_total: number;
  peak_frame: number;
  sensor_peaks: number[];
  pattern_distance: number | null;
  z_score: number | null;
  differs: boolean;
}

export interface StepStats {
  complete_steps: number;
  median_frames: number | null;
  frames_variation_pct: number | null;
  median_pattern_distance: number | null;
}

export interface StepAnalysisResponse {
  dataset_id: string;
  frame_count: number;
  baseline_total: number;
  threshold_total: number;
  loaded: boolean[];
  total: number[];
  steps: StepInfo[];
  stats: StepStats;
  notes: string[];
  method: string;
}



export interface MLAnalysisResponse {
  dataset_id: string;
  participant: string;
  take: string;
  side: 'L' | 'R';
  side_label: string;
  cluster_id: number;
  cluster_label: string;
  cluster_size: number;
  cluster_distribution: Record<string, number>;
  recordings_used: number;
  silhouette_score: number | null;
  distance_to_cluster_center: number;
  model: string;
  model_version: string;
  feature_count: number;
  frames_analysed: number;
  interpretation: string;
  disclaimer: string;
}


/** Local CSV parsed capture for offline browser-only inspection */
export interface LocalParsedRecording {
  filename: string;
  frameCount: number;
  sensorCount: number;
  frames: number[][];
  hasSumP: boolean;
  sumpValues: number[] | null;
}

export interface PatientComfortLogEntry {
  id: string;
  dayLabel: string;
  wearHours: number;
  comfortScore: number;
  note: string;
}


/** Legacy presentation-only types retained for the current Antigravity UI.
 * These describe clearly labelled synthetic previews, not clinical measurements.
 */
export type FootSide = 'left' | 'right';
export type GaitPhaseKey = 'heel-strike' | 'midstance' | 'toe-off' | 'unloaded';
export type PlantarZoneId =
  | 'hallux' | 'lesser-toes' | 'met-1' | 'met-2-3'
  | 'met-4-5' | 'midfoot' | 'medial-heel' | 'lateral-heel';

export interface PlantarZonePreview {
  id: PlantarZoneId;
  label: string;
  biomechanicalRole: string;
  regionGroup: string;
  sampleKpaByPhase: Record<GaitPhaseKey, Record<FootSide, number>>;
  contactAreaPct: Record<GaitPhaseKey, number>;
}

export interface OrthoticParameters {
  targetSide: 'left' | 'right' | 'bilateral';
  archHeightMm: number;
  heelCupDepthMm: number;
  forefootPostingDeg: number;
  metatarsalPadMm: number;
  heelShoreA: number;
  midfootShoreA: number;
  forefootShoreA: number;
  latticeDensityPct: number;
}

export interface OrthoticRegionProfile {
  region: string;
  targetShoreA: number;
  stiffnessIndex: number;
  cushioningIndex: number;
}

export type SubjectWorkflowStage =
  | 'Template Preview'
  | 'Draft Orthotic Spec'
  | 'Awaiting Sensor Capture';

export interface SubjectPreviewRecord {
  id: string;
  cohortTag: string;
  archMorphology: 'Neutral' | 'Pes Planus (Flat)' | 'Pes Cavus (High)';
  workflowStage: SubjectWorkflowStage;
  footLengthMm: number;
  studyProtocol: string;
  lastUpdatedLabel: string;
  notes: string;
  isSyntheticPlaceholder: boolean;
}

export interface ReportTemplatePreview {
  id: string;
  title: string;
  category: string;
  status: string;
  summary: string;
  estimatedSections: number;
  sections: Array<{
    heading: string;
    placeholderMetricLabel: string;
    description: string;
  }>;
}
