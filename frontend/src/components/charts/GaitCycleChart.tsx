import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity } from 'lucide-react';
import { ILLUSTRATIVE_GAIT_CURVE } from '../../data/placeholderData';

interface GaitCycleChartProps {
  emptyState?: boolean;
  height?: number;
}

export function GaitCycleChart({ emptyState = false, height = 270 }: GaitCycleChartProps) {
  if (emptyState) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-xs ring-1 ring-slate-200">
          <Activity className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-3 text-sm font-medium text-navy-900">
          No Stance Telemetry Loaded
        </p>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Connect a pressure mat stream or import a local CSV capture in Pressure Analysis to
          replace this empty state.
        </p>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={ILLUSTRATIVE_GAIT_CURVE}
          margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
        >
          <defs>
            <linearGradient id="heelGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0f2537" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0f2537" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="forefootGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2a7b7b" stopOpacity={0.26} />
              <stop offset="95%" stopColor="#2a7b7b" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="stancePct"
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: '#64748b' }}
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
            labelFormatter={(v) => `Stance Phase: ${v}% (Illustrative)`}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
            iconType="circle"
          />
          <Area
            type="monotone"
            dataKey="heelLoadIdx"
            name="Heel Load Index (Preview)"
            stroke="#0f2537"
            strokeWidth={2}
            fill="url(#heelGrad)"
          />
          <Area
            type="monotone"
            dataKey="midfootLoadIdx"
            name="Midfoot Load Index (Preview)"
            stroke="#64748b"
            strokeWidth={1.75}
            strokeDasharray="4 4"
            fill="none"
          />
          <Area
            type="monotone"
            dataKey="forefootLoadIdx"
            name="Forefoot Load Index (Preview)"
            stroke="#2a7b7b"
            strokeWidth={2}
            fill="url(#forefootGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
