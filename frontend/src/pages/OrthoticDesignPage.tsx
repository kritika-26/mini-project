
import { useEffect, useState } from 'react';
import {
  Activity,
  Download,
  RefreshCw,
  Footprints,
  Ruler,
  Target,
} from 'lucide-react';

import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';

import { useDatasetContext } from '../context/DatasetContext';
import { plantorixApi } from '../services/plantorixApi';

import type { OrthoticDesignResponse } from '../types/research';

interface BackendDesignParams {
  topPercent: number;
  depthMm: number;
  baseMm: number;
}

const DEFAULT_BACKEND_PARAMS: BackendDesignParams = {
  topPercent: 20,
  depthMm: 3,
  baseMm: 8,
};

export function OrthoticDesignPage() {
  const { status, selectedDatasetId, selectedRecording } =
    useDatasetContext();

  const [backendParams, setBackendParams] =
    useState<BackendDesignParams>(DEFAULT_BACKEND_PARAMS);

  const [design, setDesign] =
    useState<OrthoticDesignResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [designError, setDesignError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);

  const invalidParams =
    backendParams.depthMm > backendParams.baseMm - 1;

  // Automatically generate a new design whenever the recording changes.
  useEffect(() => {
    let active = true;

    async function loadDesign() {
      if (status !== 'connected' || !selectedDatasetId) {
        setDesign(null);
        setDesignError('Select a recording and connect the backend.');
        return;
      }

      setLoading(true);
      setDesign(null);
      setDesignError(null);
      setDownloadMessage(null);

      try {
        const result = await plantorixApi.getOrthoticDesign(
          selectedDatasetId,
          DEFAULT_BACKEND_PARAMS
        );

        if (active) {
          setDesign(result);
        }
      } catch (error) {
        if (active) {
          setDesignError(
            error instanceof Error
              ? error.message
              : 'Unable to generate the orthotic design.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDesign();

    return () => {
      active = false;
    };
  }, [selectedDatasetId, status]);

  async function generatePressureDesign() {
    if (!selectedDatasetId || status !== 'connected') {
      setDesignError('Backend connection is required.');
      return;
    }

    if (invalidParams) {
      setDesignError(
        'Relief depth must leave at least 1 mm of base material.'
      );
      return;
    }

    setLoading(true);
    setDesignError(null);
    setDownloadMessage(null);

    try {
      const result = await plantorixApi.getOrthoticDesign(
        selectedDatasetId,
        backendParams
      );

      setDesign(result);
    } catch (error) {
      setDesign(null);
      setDesignError(
        error instanceof Error
          ? error.message
          : 'Unable to generate the design.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadStl() {
    if (!design || design.dataset_id !== selectedDatasetId) {
      setDownloadMessage('Generate the current recording design first.');
      return;
    }

    if (invalidParams) {
      setDownloadMessage(
        'Relief depth must leave at least 1 mm of base material.'
      );
      return;
    }

    setDownloading(true);
    setDownloadMessage(null);

    try {
      const result = await plantorixApi.downloadOrthoticStl(
        selectedDatasetId,
        backendParams
      );

      setDownloadMessage(
        `STL downloaded: ${result.filename} (${(
          result.byteLength / 1024
        ).toFixed(1)} KB)`
      );
    } catch (error) {
      setDownloadMessage(
        error instanceof Error
          ? error.message
          : 'STL download failed.'
      );
    } finally {
      setDownloading(false);
    }
  }

  const designIsCurrent =
    design !== null && design.dataset_id === selectedDatasetId;

  const width = design?.dimensions_mm.width ?? 1;
  const length = design?.dimensions_mm.length ?? 1;

  const outlinePoints =
    design?.outline_mm
      .map(([x, y]) => `${x},${y}`)
      .join(' ') ?? '';

  return (
    <div className="space-y-6">
      <DataDisclaimerBanner
        title="Pressure-Based Orthotic Design"
        message="This research prototype analyses the selected plantar-pressure recording to identify high-pressure sensors and generate illustrative relief-pocket geometry. It is not clinically validated and does not provide a medical prescription."
      />

      {/* Selected recording */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <div>
            <p className="text-xs text-slate-500">
              Selected pressure recording
            </p>

            <p className="text-lg font-semibold text-navy-900">
              {selectedDatasetId ?? 'No recording selected'}
            </p>

            <p className="text-xs text-slate-500">
              Participant: {selectedRecording?.participant ?? '—'}
              {' · '}
              Side: {selectedRecording?.side ?? '—'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant={status === 'connected' ? 'teal' : 'neutral'}
            >
              {status === 'connected'
                ? 'Backend Connected'
                : 'Backend Offline'}
            </Badge>

            <Button
              size="sm"
              variant="secondary"
              onClick={() => void generatePressureDesign()}
              disabled={loading || status !== 'connected'}
            >
              <RefreshCw className="h-4 w-4" />
              {loading ? 'Generating...' : 'Regenerate'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Design parameters */}
      <Card>
        <CardHeader
          title="Pressure-Based Design Parameters"
          subtitle="These parameters are sent to the backend geometry engine."
          action={<Badge variant="teal">Backend Engine</Badge>}
        />

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label htmlFor="topPercent" className="font-medium">
                  High-pressure sensor selection
                </label>
                <strong className="text-teal-700">
                  {backendParams.topPercent}%
                </strong>
              </div>

              <input
                id="topPercent"
                type="range"
                min={5}
                max={50}
                step={5}
                value={backendParams.topPercent}
                onChange={(event) =>
                  setBackendParams((previous) => ({
                    ...previous,
                    topPercent: Number(event.target.value),
                  }))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Selects the highest-pressure sensors.
              </p>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label htmlFor="depthMm" className="font-medium">
                  Relief Pocket Depth
                </label>
                <strong className="text-teal-700">
                  {backendParams.depthMm} mm
                </strong>
              </div>

              <input
                id="depthMm"
                type="range"
                min={0.5}
                max={6}
                step={0.5}
                value={backendParams.depthMm}
                onChange={(event) =>
                  setBackendParams((previous) => ({
                    ...previous,
                    depthMm: Number(event.target.value),
                  }))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Demonstration depth for relief pockets.
              </p>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label htmlFor="baseMm" className="font-medium">
                  Base Plate Thickness
                </label>
                <strong className="text-teal-700">
                  {backendParams.baseMm} mm
                </strong>
              </div>

              <input
                id="baseMm"
                type="range"
                min={4}
                max={12}
                step={0.5}
                value={backendParams.baseMm}
                onChange={(event) =>
                  setBackendParams((previous) => ({
                    ...previous,
                    baseMm: Number(event.target.value),
                  }))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Demonstration base thickness.
              </p>
            </div>
          </div>

          {invalidParams && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Relief depth must leave at least 1 mm of base material.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              variant="teal"
              onClick={() => void generatePressureDesign()}
              disabled={loading || status !== 'connected' || invalidParams}
            >
              <Activity className="h-4 w-4" />
              Generate Design
            </Button>

            <Button
              variant="secondary"
              onClick={handleDownloadStl}
              disabled={
                downloading ||
                !designIsCurrent ||
                loading ||
                invalidParams
              }
            >
              <Download className="h-4 w-4" />
              {downloading ? 'Downloading...' : 'Download STL'}
            </Button>
          </div>

          {loading && (
            <p className="text-sm text-slate-500">
              Analysing recording and generating the insole geometry...
            </p>
          )}

          {designError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {designError}
            </p>
          )}

          {downloadMessage && (
            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              {downloadMessage}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recording-specific design output */}
      {designIsCurrent && design && (
        <Card>
          <CardHeader
            title="Generated Orthotic Design"
            subtitle={`Actual pressure data from ${design.dataset_id}`}
            action={<Badge variant="teal">Dataset Generated</Badge>}
          />

          <CardContent className="space-y-5">
            {/* Design metrics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3">
                <Target className="mb-2 h-4 w-4 text-teal-700" />
                <p className="text-xs text-slate-500">Selected Sensors</p>
                <p className="text-xl font-bold text-navy-900">
                  {design.selected_count}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <Activity className="mb-2 h-4 w-4 text-teal-700" />
                <p className="text-xs text-slate-500">Pressure Zones</p>
                <p className="text-xl font-bold text-navy-900">
                  {design.zones.length}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <Ruler className="mb-2 h-4 w-4 text-teal-700" />
                <p className="text-xs text-slate-500">Insole Length</p>
                <p className="text-xl font-bold text-navy-900">
                  {design.dimensions_mm.length} mm
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <Footprints className="mb-2 h-4 w-4 text-teal-700" />
                <p className="text-xs text-slate-500">Insole Width</p>
                <p className="text-xl font-bold text-navy-900">
                  {design.dimensions_mm.width} mm
                </p>
              </div>
            </div>

            {/* SVG preview */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-navy-900">
                    Recording-Based Insole Map
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sensor positions and relief locations from backend geometry
                  </p>
                </div>

                <Badge variant="teal">
                  {design.side === 'L' ? 'Left Foot' : 'Right Foot'}
                </Badge>
              </div>

              <div className="mx-auto max-w-md">
                <svg
                  viewBox={`-5 -5 ${width + 10} ${length + 10}`}
                  width="260"
                  height="480"
                  preserveAspectRatio="xMidYMid meet"
                  className="mx-auto block max-w-full"
                  role="img"
                  aria-label={`${design.side === 'L' ? 'Left' : 'Right'} foot insole preview with pressure sensors`}
                >
                  {/* Mirror the complete drawing, not just the outline.
                      Sensor positions therefore remain aligned. */}
                  <g transform={`translate(${width}, 0) scale(-1, 1)`}>
                    <polygon
                      points={outlinePoints}
                      fill="#d9efec"
                      stroke="#164e63"
                      strokeWidth={1.5}
                      strokeLinejoin="round"
                    />

                    {design.sensors.map((sensor) => (
                      <g key={sensor.csv_index}>
                        <circle
                          cx={sensor.x_mm}
                          cy={sensor.y_mm}
                          r={
                            sensor.selected
                              ? Math.max(2.5, design.pocket_radius_mm * 0.7)
                              : 2
                          }
                          fill={sensor.selected ? '#e46b45' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={0.7}
                        >
                          <title>
                            {sensor.label}: {sensor.peak_value} peak pressure
                            {sensor.selected ? ' — selected' : ''}
                          </title>
                        </circle>
                      </g>
                    ))}
                  </g>
                </svg>
              </div>

              <div className="mt-3 flex flex-wrap justify-center gap-5 text-xs text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#e46b45]" />
                  Selected high-pressure sensor
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-slate-500" />
                  Other sensor
                </span>
              </div>

              <p className="mt-3 text-center text-xs text-slate-500">
                Simplified sensor-array outline. This is not an anatomical foot scan.
              </p>
            </div>

            {/* Pressure zones */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-navy-900">
                Identified High-Pressure Zones
              </h3>

              {design.zones.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No pressure zones were identified.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="p-2">Zone</th>
                        <th className="p-2">Position</th>
                        <th className="p-2">Sensors</th>
                        <th className="p-2">Peak Value</th>
                        <th className="p-2">Centre (mm)</th>
                      </tr>
                    </thead>

                    <tbody>
                      {design.zones.map((zone) => (
                        <tr key={zone.id} className="border-b border-slate-100">
                          <td className="p-2 font-semibold">{zone.id}</td>
                          <td className="p-2">{zone.position_along_insole}</td>
                          <td className="p-2">{zone.sensor_indices.join(', ')}</td>
                          <td className="p-2">{zone.peak_value}</td>
                          <td className="p-2">
                            {zone.centre_x_mm}, {zone.centre_y_mm}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Sensor details */}
            <div>
              <h3 className="mb-2 text-sm font-semibold text-navy-900">
                Sensor Pressure Details
              </h3>

              <p className="mb-2 text-xs text-slate-500">
                Peak values are calculated using the 95th percentile
                across the selected recording.
              </p>

              <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50">
                    <tr>
                      <th className="p-2">Sensor</th>
                      <th className="p-2">Peak Value</th>
                      <th className="p-2">Zone</th>
                      <th className="p-2">Selection</th>
                    </tr>
                  </thead>

                  <tbody>
                    {design.sensors.map((sensor) => (
                      <tr key={sensor.csv_index} className="border-t border-slate-100">
                        <td className="p-2">{sensor.label}</td>
                        <td className="p-2">{sensor.peak_value}</td>
                        <td className="p-2">{sensor.zone ?? '—'}</td>
                        <td className="p-2">
                          {sensor.selected ? (
                            <Badge variant="teal">Selected</Badge>
                          ) : (
                            <span className="text-slate-400">Not selected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dimensions */}
            <div className="rounded-lg bg-slate-50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-navy-900">
                Generated Dimensions
              </h3>

              <p className="text-xs text-slate-600">
                Length: {design.dimensions_mm.length} mm
                {' · '}
                Width: {design.dimensions_mm.width} mm
                {' · '}
                Thickness: {design.dimensions_mm.thickness} mm
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {design.scale_basis}
              </p>
            </div>

            {/* Limitations */}
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-amber-900">
                Research Limitations
              </h3>

              <ul className="list-disc space-y-1 pl-4 text-xs text-amber-800">
                {design.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>

              <p className="mt-3 text-xs text-amber-900">
                {design.disclaimer}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
