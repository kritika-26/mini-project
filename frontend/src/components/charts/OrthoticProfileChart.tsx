import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { OrthoticParameters, OrthoticRegionProfile } from '../../types/research';

interface OrthoticProfileChartProps {
  params: OrthoticParameters;
  height?: number;
}

/**
 * Derives an illustrative regional stiffness/cushioning profile directly from
 * the parametric orthotic controls so the researcher can preview relative trade-offs.
 */
function buildProfileData(params: OrthoticParameters): OrthoticRegionProfile[] {
  const clamp = (n: number) => Math.max(10, Math.min(100, Math.round(n)));

  return [
    {
      region: 'Heel Cup',
      targetShoreA: params.heelShoreA,
      stiffnessIndex: clamp(params.heelShoreA * 0.9 + params.heelCupDepthMm * 1.4),
      cushioningIndex: clamp(110 - params.heelShoreA * 1.15 - params.latticeDensityPct * 0.2),
    },
    {
      region: 'Medial Arch',
      targetShoreA: params.midfootShoreA,
      stiffnessIndex: clamp(params.midfootShoreA * 1.05 + params.archHeightMm * 1.2),
      cushioningIndex: clamp(105 - params.midfootShoreA * 1.1),
    },
    {
      region: 'Forefoot Pad',
      targetShoreA: params.forefootShoreA,
      stiffnessIndex: clamp(params.forefootShoreA * 0.85 + Math.abs(params.forefootPostingDeg) * 2),
      cushioningIndex: clamp(112 - params.forefootShoreA * 1.15 + params.metatarsalPadMm * 1.5),
    },
  ];
}

export function OrthoticProfileChart({ params, height = 240 }: OrthoticProfileChartProps) {
  const data = buildProfileData(params);

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="region"
            tick={{ fontSize: 11, fill: '#475569' }}
            axisLine={{ stroke: '#e2e8f0' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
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
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar
            dataKey="stiffnessIndex"
            name="Relative Support Stiffness"
            fill="#0f2537"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="cushioningIndex"
            name="Relative Cushioning"
            fill="#2a7b7b"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
