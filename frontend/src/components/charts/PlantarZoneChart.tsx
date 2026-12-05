import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GaitPhaseKey, PlantarZoneId, PlantarZonePreview } from '../../types/research';

interface PlantarZoneChartProps {
  zones: PlantarZonePreview[];
  phase: GaitPhaseKey;
  selectedZoneId: PlantarZoneId;
  onSelectZone?: (id: PlantarZoneId) => void;
  height?: number;
}

const SHORT_LABELS: Record<PlantarZoneId, string> = {
  hallux: 'Hallux',
  'lesser-toes': 'Toes 2–5',
  'met-1': 'Met 1',
  'met-2-3': 'Met 2–3',
  'met-4-5': 'Met 4–5',
  midfoot: 'Midfoot',
  'medial-heel': 'Med Heel',
  'lateral-heel': 'Lat Heel',
};

export function PlantarZoneChart({
  zones,
  phase,
  selectedZoneId,
  onSelectZone,
  height = 280,
}: PlantarZoneChartProps) {
  const chartData = zones.map((zone) => ({
    id: zone.id,
    name: SHORT_LABELS[zone.id],
    fullLabel: zone.label,
    leftKpa: zone.sampleKpaByPhase[phase].left,
    rightKpa: zone.sampleKpaByPhase[phase].right,
  }));

  if (phase === 'unloaded') {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center"
      >
        <p className="text-sm font-medium text-navy-900">Unloaded Reference State (0 kPa)</p>
        <p className="mt-1 max-w-md text-xs text-slate-500">
          Select Heel Strike, Midstance, or Toe-Off above to inspect illustrative synthetic zone
          distributions, or import a local CSV capture.
        </p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 10, right: 12, left: 6, bottom: 0 }}
          onClick={(state) => {
            const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
            if (idx >= 0 && chartData[idx] && onSelectZone) {
              onSelectZone(chartData[idx].id);
            }
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            width={54}
            unit=" kPa"
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              borderRadius: '0.5rem',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 37, 55, 0.08)',
            }}
            labelFormatter={(_, payload) => {
              const first = payload?.[0]?.payload as { fullLabel?: string } | undefined;
              return `${first?.fullLabel ?? ''} (Illustrative Preview)`;
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar dataKey="leftKpa" name="Left Foot (Sample kPa)" fill="#0f2537" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell
                key={`left-${entry.id}`}
                fill={entry.id === selectedZoneId ? '#091826' : '#0f2537'}
                fillOpacity={entry.id === selectedZoneId ? 1 : 0.78}
                className="cursor-pointer"
              />
            ))}
          </Bar>
          <Bar dataKey="rightKpa" name="Right Foot (Sample kPa)" fill="#2a7b7b" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell
                key={`right-${entry.id}`}
                fill={entry.id === selectedZoneId ? '#1f6060' : '#2a7b7b'}
                fillOpacity={entry.id === selectedZoneId ? 1 : 0.8}
                className="cursor-pointer"
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
