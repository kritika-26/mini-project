import type { OrthoticParameters } from '../../types/research';

interface OrthoticSchematicProps {
  params: OrthoticParameters;
}

/**
 * Interactive SVG sagittal cross-section schematic reflecting parametric
 * arch height, heel cup depth, metatarsal pad elevation, and durometer zoning.
 */
export function OrthoticSchematic({ params }: OrthoticSchematicProps) {
  // Map mm inputs into SVG vertical geometry offsets
  const archPeakY = 92 - (params.archHeightMm - 8) * 1.9;
  const heelRimY = 94 - (params.heelCupDepthMm - 6) * 1.4;
  const metPadLift = params.metatarsalPadMm * 1.1;

  const profilePath = `
    M 32 ${heelRimY}
    Q 58 122, 108 118
    Q 175 ${archPeakY}, 248 114
    Q 290 ${116 - metPadLift}, 342 122
    L 368 126
    L 368 134
    L 32 134
    Z
  `;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-navy-900">
          Sagittal Parametric Cross-Section (Preview)
        </span>
        <span className="text-slate-500 tabular-nums">
          Target: {params.targetSide === 'bilateral' ? 'Bilateral Pair' : `${params.targetSide} side`}
        </span>
      </div>

      <svg
        viewBox="0 0 400 165"
        className="w-full max-w-xl mx-auto"
        role="img"
        aria-label="Parametric orthotic sagittal cross-section schematic"
      >
        {/* Reference baseline grid */}
        <line x1="24" y1="134" x2="376" y2="134" stroke="#94a3b8" strokeWidth="1.5" />
        <line
          x1="24"
          y1="95"
          x2="376"
          y2="95"
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Zone background markers */}
        <rect x="32" y="138" width="90" height="8" rx="2" fill="#0f2537" opacity="0.85" />
        <rect x="126" y="138" width="128" height="8" rx="2" fill="#2a7b7b" opacity="0.85" />
        <rect x="258" y="138" width="110" height="8" rx="2" fill="#64748b" opacity="0.7" />

        {/* Insole body */}
        <path
          d={profilePath}
          fill="#e3f2f2"
          stroke="#0f2537"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Arch height callout */}
        <line
          x1="180"
          y1={archPeakY + 12}
          x2="180"
          y2="134"
          stroke="#1f6060"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle cx="180" cy={archPeakY + 11} r="3.5" fill="#1f6060" />

        {/* Labels */}
        <text x="77" y="158" textAnchor="middle" fontSize="10" fill="#0f2537" fontWeight="600">
          Heel ({params.heelShoreA}A)
        </text>
        <text x="190" y="158" textAnchor="middle" fontSize="10" fill="#1f6060" fontWeight="600">
          Arch {params.archHeightMm}mm ({params.midfootShoreA}A)
        </text>
        <text x="313" y="158" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="600">
          Forefoot ({params.forefootShoreA}A)
        </text>

        <text x="34" y={heelRimY - 8} fontSize="10" fill="#0f2537" fontWeight="500">
          Cup {params.heelCupDepthMm}mm
        </text>
        <text x="292" y="96" fontSize="10" fill="#475569" fontWeight="500">
          Post {params.forefootPostingDeg > 0 ? `+${params.forefootPostingDeg}` : params.forefootPostingDeg}°
        </text>
      </svg>
    </div>
  );
}
