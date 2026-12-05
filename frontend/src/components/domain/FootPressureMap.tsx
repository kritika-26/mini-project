import type { FootSide, GaitPhaseKey, PlantarZoneId, PlantarZonePreview } from '../../types/research';

interface FootPressureMapProps {
  zones: PlantarZonePreview[];
  phase: GaitPhaseKey;
  side: FootSide;
  selectedZoneId: PlantarZoneId;
  onSelectZone: (id: PlantarZoneId) => void;
}

function getZoneFill(kpa: number): { fill: string; text: string } {
  if (kpa <= 0) return { fill: '#f1f5f9', text: '#64748b' };
  if (kpa < 60) return { fill: '#e3f2f2', text: '#1f6060' };
  if (kpa < 150) return { fill: '#99d1d1', text: '#0f2537' };
  if (kpa < 230) return { fill: '#2a7b7b', text: '#ffffff' };
  return { fill: '#0f2537', text: '#ffffff' };
}

interface ZoneShape {
  id: PlantarZoneId;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  short: string;
}

const LEFT_ZONE_SHAPES: ZoneShape[] = [
  { id: 'hallux', cx: 122, cy: 50, rx: 16, ry: 21, short: 'H' },
  { id: 'lesser-toes', cx: 74, cy: 62, rx: 28, ry: 16, short: 'T2-5' },
  { id: 'met-1', cx: 122, cy: 112, rx: 17, ry: 21, short: 'M1' },
  { id: 'met-2-3', cx: 88, cy: 114, rx: 16, ry: 21, short: 'M2-3' },
  { id: 'met-4-5', cx: 56, cy: 120, rx: 14, ry: 20, short: 'M4-5' },
  { id: 'midfoot', cx: 78, cy: 185, rx: 24, ry: 40, short: 'MF' },
  { id: 'medial-heel', cx: 102, cy: 266, rx: 15, ry: 28, short: 'MH' },
  { id: 'lateral-heel', cx: 70, cy: 266, rx: 15, ry: 28, short: 'LH' },
];

export function FootPressureMap({
  zones,
  phase,
  side,
  selectedZoneId,
  onSelectZone,
}: FootPressureMapProps) {
  const zoneById = new Map(zones.map((z) => [z.id, z]));

  // Mirror X around svg center (x = 90) when displaying the right foot plantar view
  const mirrorX = (cx: number) => (side === 'right' ? 180 - cx : cx);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 180 320"
        className="h-72 w-44 select-none"
        role="img"
        aria-label={`${side === 'left' ? 'Left' : 'Right'} plantar anatomical zone map`}
      >
        {/* Subtle Foot Silhouette */}
        <g transform={side === 'right' ? 'translate(180,0) scale(-1,1)' : undefined}>
          <path
            d="M 94 20 C 122 20, 144 45, 145 92 C 146 135, 130 164, 126 198 C 123 226, 128 262, 118 288 C 109 306, 67 306, 56 286 C 46 265, 50 225, 44 192 C 36 152, 34 112, 42 78 C 50 42, 68 20, 94 20 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="2"
          />
        </g>

        {/* Interactive Anatomical Zones */}
        {LEFT_ZONE_SHAPES.map((shape) => {
          const zone = zoneById.get(shape.id);
          const kpa = zone ? zone.sampleKpaByPhase[phase][side] : 0;
          const colors = getZoneFill(kpa);
          const isSelected = shape.id === selectedZoneId;
          const cx = mirrorX(shape.cx);

          return (
            <g
              key={shape.id}
              onClick={() => onSelectZone(shape.id)}
              className="cursor-pointer transition-opacity hover:opacity-90"
              role="button"
              tabIndex={0}
              aria-label={`${zone?.label ?? shape.id}: ${kpa} kPa preview`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectZone(shape.id);
                }
              }}
            >
              <ellipse
                cx={cx}
                cy={shape.cy}
                rx={shape.rx}
                ry={shape.ry}
                fill={colors.fill}
                stroke={isSelected ? '#091826' : '#94a3b8'}
                strokeWidth={isSelected ? 2.5 : 1}
              />
              <text
                x={cx}
                y={shape.cy + 3}
                textAnchor="middle"
                fontSize="9"
                fontWeight="600"
                fill={colors.text}
              >
                {shape.short}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Compact Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#f1f5f9] ring-1 ring-slate-300" />
          0 kPa
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#e3f2f2]" />
          Low
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#99d1d1]" />
          Moderate
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#2a7b7b]" />
          Elevated
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#0f2537]" />
          Peak
        </span>
      </div>
    </div>
  );
}
