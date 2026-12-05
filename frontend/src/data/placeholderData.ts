import type {
  OrthoticDesignResponse,
  PatientComfortLogEntry,
  RecordingItem,
} from '../types/research';

/**
 * STRICTLY ILLUSTRATIVE OFFLINE FALLBACK DATA
 * Used ONLY when the FastAPI backend is unreachable so the interface remains
 * inspectable. All units are raw 12-bit sensor counts (0–4096), never kPa.
 * No invented anatomical coordinates or CoP trajectories are included.
 */

export const OFFLINE_SAMPLE_RECORDINGS: RecordingItem[] = [
  {
    dataset_id: 'DEMO_OFFLINE_L',
    participant: 'DEMO',
    take: 'OFFLINE',
    side: 'L',
    filename: 'illustrative_offline_32ch_L.csv',
    known_issue: 'Offline fallback sample — start FastAPI backend to load the 310 real recordings.',
  },
  {
    dataset_id: 'DEMO_OFFLINE_R',
    participant: 'DEMO',
    take: 'OFFLINE',
    side: 'R',
    filename: 'illustrative_offline_32ch_R.csv',
    known_issue: 'Offline fallback sample — start FastAPI backend to load the 310 real recordings.',
  },
];

/** 12 illustrative frames of 32-channel raw counts (0..4096) for offline fallback */
export const OFFLINE_ILLUSTRATIVE_FRAMES: number[][] = Array.from({ length: 12 }, (_, frameIdx) => {
  const phase = (frameIdx / 11) * Math.PI;
  const envelope = Math.sin(phase);
  return Array.from({ length: 32 }, (__, ch) => {
    const channelBias = ((ch * 7) % 13) * 45;
    const wave = Math.round(Math.max(0, envelope * (650 + channelBias * 2.2) + ((ch + frameIdx) % 5) * 35));
    return Math.min(4095, wave);
  });
});

export const OFFLINE_ILLUSTRATIVE_ORTHOTIC_PREVIEW: OrthoticDesignResponse = {
  dataset_id: 'DEMO_OFFLINE_L',
  side: 'L',
  parameters: {
    top_percent: 20,
    relief_depth_mm: 3.0,
    base_thickness_mm: 8.0,
    peak_definition: 'Illustrative offline preview only (not derived from live dataset)',
    values_are_demonstration_only: true,
  },
  dimensions_mm: {
    length: 253.3,
    width: 92.4,
    thickness: 8.0,
  },
  scale_basis: 'Offline demonstration placeholder — connect FastAPI backend for real EU-shoe-size scaling.',
  pocket_radius_mm: 6.8,
  selected_count: 7,
  zones: [
    {
      id: 'Z1',
      sensor_indices: [2, 3, 7],
      peak_value: 2140,
      centre_x_mm: 48.0,
      centre_y_mm: 182.0,
      position_along_insole: 'toe end',
    },
    {
      id: 'Z2',
      sensor_indices: [24, 25],
      peak_value: 1860,
      centre_x_mm: 44.0,
      centre_y_mm: 42.0,
      position_along_insole: 'heel end',
    },
  ],
  sensors: Array.from({ length: 32 }, (_, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const selected = [2, 3, 7, 11, 24, 25, 28].includes(idx);
    return {
      csv_index: idx,
      label: idx + 1,
      x_mm: Number((18 + col * 18.5).toFixed(1)),
      y_mm: Number((28 + row * 28).toFixed(1)),
      peak_value: selected ? 1850 + (idx % 5) * 90 : 420 + (idx % 7) * 110,
      selected,
      zone: [2, 3, 7].includes(idx) ? 'Z1' : [24, 25].includes(idx) ? 'Z2' : selected ? 'Z3' : null,
    };
  }),
  outline_mm: [
    [22, 12],
    [68, 12],
    [84, 64],
    [86, 178],
    [76, 236],
    [46, 246],
    [18, 232],
    [10, 160],
    [14, 60],
    [22, 12],
  ],
  warnings: [
    'Backend API is offline: displaying an illustrative geometric placeholder.',
    'Start the FastAPI backend to generate real 95th-percentile designs and download binary STL files.',
  ],
  disclaimer:
    'Illustrative demonstration only. Not clinically validated, not a prescription, and not print-ready.',
};

export const INITIAL_PATIENT_DEMO_LOGS: PatientComfortLogEntry[] = [
  {
    id: 'demo-log-1',
    dayLabel: 'Day 1 · Break-in Session',
    wearHours: 1.5,
    comfortScore: 4,
    note: 'Sample local entry: mild arch awareness during initial 90-minute walk.',
  },
  {
    id: 'demo-log-2',
    dayLabel: 'Day 3 · Gradual Ramp',
    wearHours: 3.0,
    comfortScore: 5,
    note: 'Sample local entry: comfortable heel transition during daily errands.',
  },
];


// The following datasets exist only to keep the original UI preview usable
// while the backend is disconnected. They are synthetic and must never be
// interpreted as measured plantar pressure or clinical records.

import type {
  FootSide,
  GaitPhaseKey,
  OrthoticParameters,
  PlantarZonePreview,
  ReportTemplatePreview,
  SubjectPreviewRecord,
} from '../types/research';

export const DEFAULT_ORTHOTIC_PARAMS: OrthoticParameters = {
  targetSide: 'bilateral',
  archHeightMm: 16,
  heelCupDepthMm: 10,
  forefootPostingDeg: 0,
  metatarsalPadMm: 3,
  heelShoreA: 45,
  midfootShoreA: 60,
  forefootShoreA: 40,
  latticeDensityPct: 50,
};

const previewPhases: GaitPhaseKey[] = ['heel-strike', 'midstance', 'toe-off', 'unloaded'];
const previewValues: Record<GaitPhaseKey, [number, number][]> = {
  'heel-strike': [[30,28],[12,10],[8,9],[5,6],[3,4],[2,2],[150,145],[130,125]],
  midstance: [[18,17],[22,20],[55,52],[65,62],[42,40],[35,33],[90,88],[85,82]],
  'toe-off': [[75,72],[120,116],[145,140],[155,150],[130,125],[20,18],[8,7],[7,6]],
  unloaded: [[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]],
};
const zoneInfo: Array<[PlantarZonePreview['id'], string, string, string]> = [
  ['hallux','Hallux','Great toe region','Forefoot'],
  ['lesser-toes','Lesser toes','Toes two through five','Forefoot'],
  ['met-1','Metatarsal 1','First metatarsal region','Forefoot'],
  ['met-2-3','Metatarsals 2–3','Central metatarsal region','Forefoot'],
  ['met-4-5','Metatarsals 4–5','Lateral metatarsal region','Forefoot'],
  ['midfoot','Midfoot','Midfoot region','Midfoot'],
  ['medial-heel','Medial heel','Medial heel region','Heel'],
  ['lateral-heel','Lateral heel','Lateral heel region','Heel'],
];
export const PLANTAR_ZONES_PREVIEW: PlantarZonePreview[] = zoneInfo.map(([id,label,role,group], index) => {
  const sampleKpaByPhase = Object.fromEntries(previewPhases.map((phase) => [
    phase, { left: previewValues[phase][index][0], right: previewValues[phase][index][1] }
  ])) as Record<GaitPhaseKey, Record<FootSide, number>>;
  return {
    id, label, biomechanicalRole: role, regionGroup: group,
    sampleKpaByPhase,
    contactAreaPct: { 'heel-strike': 32, midstance: 68, 'toe-off': 44, unloaded: 0 },
  };
});

export const ILLUSTRATIVE_GAIT_CURVE = Array.from({length: 11}, (_, i) => ({
  stancePct: i * 10,
  heelLoadIdx: Math.round(Math.max(0, 90 - i * 11)),
  midfootLoadIdx: Math.round(15 + Math.sin((i / 10) * Math.PI) * 45),
  forefootLoadIdx: Math.round(Math.max(0, (i - 3) * 12)),
}));

export const INITIAL_SUBJECT_PREVIEWS: SubjectPreviewRecord[] = [
  { id:'PT-DEMO-001', cohortTag:'Reference gait cohort', archMorphology:'Neutral', workflowStage:'Awaiting Sensor Capture', footLengthMm:255, studyProtocol:'Reference walking session', lastUpdatedLabel:'Demo only', notes:'Synthetic participant preview record.', isSyntheticPlaceholder:true },
  { id:'PT-DEMO-002', cohortTag:'UI testing cohort', archMorphology:'Pes Planus (Flat)', workflowStage:'Template Preview', footLengthMm:265, studyProtocol:'Interface validation', lastUpdatedLabel:'Demo only', notes:'Synthetic participant preview record.', isSyntheticPlaceholder:true },
  { id:'PT-DEMO-003', cohortTag:'UI testing cohort', archMorphology:'Pes Cavus (High)', workflowStage:'Draft Orthotic Spec', footLengthMm:248, studyProtocol:'Interface validation', lastUpdatedLabel:'Demo only', notes:'Synthetic participant preview record.', isSyntheticPlaceholder:true },
];

export const REPORT_TEMPLATES_PREVIEW: ReportTemplatePreview[] = [
  { id:'GAIT-RESEARCH', title:'Gait Research Summary', category:'Research', status:'Template Preview', summary:'A structured outline for summarising a gait recording.', estimatedSections:4, sections:[
    {heading:'Recording Details',placeholderMetricLabel:'Dataset metadata',description:'Participant, recording side, take number and recording dimensions.'},
    {heading:'Sensor Data Summary',placeholderMetricLabel:'32-channel raw counts',description:'Summary of recorded sensor channels and raw value range.'},
    {heading:'Step Segmentation',placeholderMetricLabel:'Algorithmic segmentation',description:'Label-free stance and step segmentation output.'},
    {heading:'Limitations',placeholderMetricLabel:'Research prototype',description:'Document dataset, calibration and validation limitations.'}
  ]},
  { id:'ORTHOTIC-DESIGN', title:'Orthotic Design Specification', category:'Orthotic', status:'Template Preview', summary:'A preview of the generated research orthotic specification.', estimatedSections:3, sections:[
    {heading:'Source Recording',placeholderMetricLabel:'Dataset reference',description:'The selected recording used by the design endpoint.'},
    {heading:'Design Parameters',placeholderMetricLabel:'Backend parameters',description:'Top percentile, relief depth and base thickness.'},
    {heading:'Fabrication Disclaimer',placeholderMetricLabel:'Prototype STL',description:'Review geometry and validation limits before any fabrication.'}
  ]}
];
