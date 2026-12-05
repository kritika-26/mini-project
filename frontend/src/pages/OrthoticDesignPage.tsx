
import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Code2,
  Download,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';

import { OrthoticProfileChart } from '../components/charts/OrthoticProfileChart';
import { OrthoticSchematic } from '../components/domain/OrthoticSchematic';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';

import { DEFAULT_ORTHOTIC_PARAMS } from '../data/placeholderData';
import { useDatasetContext } from '../context/DatasetContext';
import { plantorixApi } from '../services/plantorixApi';

import type {
  OrthoticParameters,
  OrthoticDesignResponse,
} from '../types/research';

interface SliderConfig {
  key: Exclude<keyof OrthoticParameters, 'targetSide'>;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  group: 'geometry' | 'material';
}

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

const SLIDER_CONFIGS: SliderConfig[] = [
  {
    key: 'archHeightMm',
    label: 'Medial Arch Height',
    unit: 'mm',
    min: 8,
    max: 26,
    step: 1,
    group: 'geometry',
  },
  {
    key: 'heelCupDepthMm',
    label: 'Heel Cup Depth',
    unit: 'mm',
    min: 6,
    max: 18,
    step: 1,
    group: 'geometry',
  },
  {
    key: 'forefootPostingDeg',
    label: 'Forefoot Posting Angle',
    unit: '°',
    min: -6,
    max: 6,
    step: 1,
    group: 'geometry',
  },
  {
    key: 'metatarsalPadMm',
    label: 'Metatarsal Pad Elevation',
    unit: 'mm',
    min: 0,
    max: 8,
    step: 1,
    group: 'geometry',
  },
  {
    key: 'heelShoreA',
    label: 'Heel Zone Durometer',
    unit: 'Shore A',
    min: 25,
    max: 70,
    step: 1,
    group: 'material',
  },
  {
    key: 'midfootShoreA',
    label: 'Midfoot Shell Durometer',
    unit: 'Shore A',
    min: 35,
    max: 80,
    step: 1,
    group: 'material',
  },
  {
    key: 'forefootShoreA',
    label: 'Forefoot Pad Durometer',
    unit: 'Shore A',
    min: 20,
    max: 65,
    step: 1,
    group: 'material',
  },
  {
    key: 'latticeDensityPct',
    label: 'Infill Lattice Density',
    unit: '%',
    min: 20,
    max: 85,
    step: 1,
    group: 'material',
  },
];

export function OrthoticDesignPage() {
  const {
    status,
    selectedDatasetId,
    selectedRecording,
  } = useDatasetContext();

  // Existing local parametric sandbox
  const [params, setParams] =
    useState<OrthoticParameters>(DEFAULT_ORTHOTIC_PARAMS);

  const [showJsonSpec, setShowJsonSpec] = useState(false);

  // Actual backend pressure-based design
  const [backendParams, setBackendParams] =
    useState<BackendDesignParams>(DEFAULT_BACKEND_PARAMS);

  const [design, setDesign] =
    useState<OrthoticDesignResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [designError, setDesignError] = useState<string | null>(null);

  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState<string | null>(null);



  function updateParam<K extends keyof OrthoticParameters>(
    key: K,
    value: OrthoticParameters[K]
  ) {
    setParams((prev) => ({ ...prev, [key]: value }));
  }

  function updateBackendParam<K extends keyof BackendDesignParams>(
    key: K,
    value: BackendDesignParams[K]
  ) {
    setBackendParams((prev) => ({ ...prev, [key]: value }));
  }

  const generatePressureDesign = useCallback(async () => {
    if (status !== 'connected' || !selectedDatasetId) {
      setDesignError('Connect the Plantorix backend to generate a pressure-based design.');
      return;
    }

    if (backendParams.depthMm > backendParams.baseMm - 1) {
      setDesignError(
        'Relief depth must leave at least 1 mm of material in the base.'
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
      
    } catch (err) {
      setDesign(null);
      setDesignError(
        err instanceof Error
          ? err.message
          : 'Unable to generate the pressure-based design.'
      );
    } finally {
      setLoading(false);
    }
  }, [status, selectedDatasetId, backendParams]);

  // Automatically load the design when the selected recording changes.
  useEffect(() => {
    let active = true;

    async function loadInitialDesign() {
      if (status !== 'connected' || !selectedDatasetId) {
        setDesign(null);
        setDesignError(
          'Backend connection is required for pressure-based design.'
        );
        return;
      }

      setLoading(true);
      setDesignError(null);
      setDownloadMessage(null);
      setDesign(null);

      try {
        const result = await plantorixApi.getOrthoticDesign(
          selectedDatasetId,
          backendParams
        );

        if (active) {
          setDesign(result);
          //setDesignRequestCount((count) => count + 1);
        }
      } catch (err) {
        if (active) {
          setDesignError(
            err instanceof Error
              ? err.message
              : 'Unable to load the pressure-based design.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitialDesign();

    return () => {
      active = false;
    };
  }, [selectedDatasetId, status]);

  async function handleDownloadStl() {
    if (!design || design.dataset_id !== selectedDatasetId) {
      setDownloadMessage('Generate the current recording design first.');
      return;
    }

    if (backendParams.depthMm > backendParams.baseMm - 1) {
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
    } catch (err) {
      setDownloadMessage(
        err instanceof Error
          ? err.message
          : 'STL download failed.'
      );
    } finally {
      setDownloading(false);
    }
  }

  function handleDownloadLocalJson() {
    const payload = {
      schemaVersion: 'plantorix-orthotic-draft-v0',
      generatedLocally: true,
      note:
        'Client-side parametric specification draft. These eight parameters are not connected to the backend STL geometry.',
      parameters: params,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = 'plantorix-orthotic-spec-draft.json';
    anchor.click();

    URL.revokeObjectURL(url);
  }

  const geometryControls = SLIDER_CONFIGS.filter(
    (control) => control.group === 'geometry'
  );

  const materialControls = SLIDER_CONFIGS.filter(
    (control) => control.group === 'material'
  );

  const designIsCurrent =
    design !== null && design.dataset_id === selectedDatasetId;

  return (
    <div className="space-y-6">

      {/* Main disclaimer */}
      <div className="space-y-3">
        <DataDisclaimerBanner
          title="Pressure-Based Orthotic Design"
          message="This demonstration uses the selected plantar-pressure recording to identify high-pressure sensors and generate illustrative relief-pocket geometry. It is not clinically validated and does not provide a medical prescription."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setParams(DEFAULT_ORTHOTIC_PARAMS);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Sandbox
              </Button>

              <Button
                size="sm"
                variant="teal"
                onClick={handleDownloadLocalJson}
              >
                <Download className="h-3.5 w-3.5" />
                Export Draft JSON
              </Button>
            </div>
          }
        />

        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <div>
              <p className="text-xs text-slate-500">
                Selected pressure recording
              </p>

              <p className="font-semibold text-navy-900">
                {selectedRecording?.dataset_id ?? 'No recording selected'}
              </p>

              <p className="text-xs text-slate-500">
                Participant: {selectedRecording?.participant ?? '—'}
                {' · '}
                Side: {selectedRecording?.side ?? '—'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {status === 'connected' ? (
                <Badge variant="teal">Backend Connected</Badge>
              ) : (
                <Badge variant="neutral">Backend Offline</Badge>
              )}

              <Button
                size="sm"
                variant="secondary"
                onClick={() => void generatePressureDesign()}
                disabled={loading || status !== 'connected'}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {loading ? 'Generating...' : 'Regenerate'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Backend design controls */}
      <Card>
        <CardHeader
          title="Pressure-Based Design Parameters"
          subtitle="These controls directly affect the backend-generated design and STL."
          action={<Badge variant="teal">Backend Engine</Badge>}
        />

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label
                  htmlFor="topPercent"
                  className="font-medium text-navy-900"
                >
                  High-pressure sensor selection
                </label>

                <span className="font-semibold text-teal-700">
                  {backendParams.topPercent}%
                </span>
              </div>

              <input
                id="topPercent"
                type="range"
                min={5}
                max={50}
                step={5}
                value={backendParams.topPercent}
                onChange={(e) =>
                  updateBackendParam('topPercent', Number(e.target.value))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-[11px] text-slate-500">
                Percentage of the 32 sensors selected by highest peak pressure.
              </p>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label
                  htmlFor="depthMm"
                  className="font-medium text-navy-900"
                >
                  Relief Pocket Depth
                </label>

                <span className="font-semibold text-teal-700">
                  {backendParams.depthMm} mm
                </span>
              </div>

              <input
                id="depthMm"
                type="range"
                min={0.5}
                max={6}
                step={0.5}
                value={backendParams.depthMm}
                onChange={(e) =>
                  updateBackendParam('depthMm', Number(e.target.value))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-[11px] text-slate-500">
                Demonstration depth of the generated relief pockets.
              </p>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs">
                <label
                  htmlFor="baseMm"
                  className="font-medium text-navy-900"
                >
                  Base Plate Thickness
                </label>

                <span className="font-semibold text-teal-700">
                  {backendParams.baseMm} mm
                </span>
              </div>

              <input
                id="baseMm"
                type="range"
                min={4}
                max={12}
                step={0.5}
                value={backendParams.baseMm}
                onChange={(e) =>
                  updateBackendParam('baseMm', Number(e.target.value))
                }
                className="w-full accent-teal-600"
              />

              <p className="mt-1 text-[11px] text-slate-500">
                Total base thickness of the generated insole.
              </p>
            </div>
          </div>

          {backendParams.depthMm > backendParams.baseMm - 1 && (
            <p className="text-xs text-red-600">
              Invalid combination: relief depth must leave at least 1 mm of
              base material.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="teal"
              onClick={() => void generatePressureDesign()}
              disabled={
                loading ||
                status !== 'connected' ||
                backendParams.depthMm > backendParams.baseMm - 1
              }
            >
              <Activity className="h-4 w-4" />
              Generate Pressure-Based Design
            </Button>

            <Button
              variant="secondary"
              onClick={handleDownloadStl}
              disabled={
                downloading ||
                !designIsCurrent ||
                backendParams.depthMm > backendParams.baseMm - 1
              }
            >
              <Download className="h-4 w-4" />
              {downloading ? 'Downloading...' : 'Download STL'}
            </Button>
          </div>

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

          {loading && (
            <p className="text-sm text-slate-500">
              Analysing the selected pressure recording and generating design...
            </p>
          )}
        </CardContent>
      </Card>

      {/* Actual backend-generated design */}
      {designIsCurrent && design && (
        <>
          <Card>
            <CardHeader
              title="Pressure Analysis Results for Orthotic Design"
              subtitle={`Recording: ${design.dataset_id}`}
              action={<Badge variant="teal">Actual Dataset</Badge>}
            />

            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Selected Sensors</p>
                  <p className="text-xl font-bold text-navy-900">
                    {design.selected_count}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Pressure Zones</p>
                  <p className="text-xl font-bold text-navy-900">
                    {design.zones.length}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Insole Length</p>
                  <p className="text-xl font-bold text-navy-900">
                    {design.dimensions_mm.length} mm
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Insole Width</p>
                  <p className="text-xl font-bold text-navy-900">
                    {design.dimensions_mm.width} mm
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-navy-900">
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
                          <tr
                            key={zone.id}
                            className="border-b border-slate-100"
                          >
                            <td className="p-2 font-semibold">{zone.id}</td>
                            <td className="p-2">{zone.position_along_insole}</td>
                            <td className="p-2">
                              {zone.sensor_indices.join(', ')}
                            </td>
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

              <div>
                <h3 className="mb-2 text-sm font-semibold text-navy-900">
                  Sensor Pressure Details
                </h3>

                <p className="mb-2 text-xs text-slate-500">
                  Peak values use the 95th percentile across the recording.
                  Selected sensors contribute to relief-pocket generation.
                </p>

                <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50">
                      <tr>
                        <th className="p-2">Sensor</th>
                        <th className="p-2">Peak Value</th>
                        <th className="p-2">Zone</th>
                        <th className="p-2">Design Selection</th>
                      </tr>
                    </thead>

                    <tbody>
                      {design.sensors.map((sensor) => (
                        <tr
                          key={sensor.csv_index}
                          className="border-t border-slate-100"
                        >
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

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="mb-1 text-xs font-semibold text-navy-900">
                  Design dimensions and scale
                </p>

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

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="mb-2 text-xs font-semibold text-amber-900">
                  Research limitations
                </p>

                <ul className="list-disc space-y-1 pl-4 text-xs text-amber-800">
                  {design.warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>

                <p className="mt-2 text-xs text-amber-900">
                  {design.disclaimer}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Existing local parametric sandbox */}
      <div className="border-t border-slate-200 pt-5">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-navy-900">
            Parametric Orthotic Sandbox
          </h2>

          <p className="text-xs text-slate-500">
            These eight controls update the local schematic and illustrative
            support profile. They do not currently change the backend STL.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

          <Card className="lg:col-span-5">
            <CardHeader
              title="Local Design Controls"
              subtitle="Adjust geometry and regional material values"
              action={<Badge variant="neutral">Local State</Badge>}
            />

            <CardContent className="space-y-6">

              <div>
                <p className="mb-2 text-xs font-medium text-navy-900">
                  Target Side
                </p>

                <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1">
                  {(['left', 'bilateral', 'right'] as const).map(
                    (sideOption) => (
                      <button
                        key={sideOption}
                        type="button"
                        onClick={() =>
                          updateParam('targetSide', sideOption)
                        }
                        className={`cursor-pointer rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                          params.targetSide === sideOption
                            ? 'bg-white text-navy-900 shadow-xs'
                            : 'text-slate-500 hover:text-navy-900'
                        }`}
                      >
                        {sideOption}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Geometric Parameters
                </p>

                {geometryControls.map((control) => (
                  <div key={control.key}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <label
                        htmlFor={control.key}
                        className="font-medium text-navy-900"
                      >
                        {control.label}
                      </label>

                      <span className="font-semibold text-teal-700">
                        {control.key === 'forefootPostingDeg' &&
                        params[control.key] > 0
                          ? `+${params[control.key]}`
                          : params[control.key]}{' '}
                        {control.unit}
                      </span>
                    </div>

                    <input
                      id={control.key}
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={params[control.key]}
                      onChange={(e) =>
                        updateParam(control.key, Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-600"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Material &amp; Lattice Zoning
                </p>

                {materialControls.map((control) => (
                  <div key={control.key}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <label
                        htmlFor={control.key}
                        className="font-medium text-navy-900"
                      >
                        {control.label}
                      </label>

                      <span className="font-semibold text-navy-800">
                        {params[control.key]} {control.unit}
                      </span>
                    </div>

                    <input
                      id={control.key}
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={params[control.key]}
                      onChange={(e) =>
                        updateParam(control.key, Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-navy-800"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6 lg:col-span-7">
            <Card>
              <CardHeader
                title="Parametric Insole Schematic"
                subtitle="Local visualisation of geometry slider changes"
                action={
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowJsonSpec((prev) => !prev)}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {showJsonSpec ? 'Hide JSON' : 'View Draft JSON'}
                  </Button>
                }
              />

              <CardContent className="space-y-4">
                <OrthoticSchematic params={params} />

                {showJsonSpec && (
                  <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-navy-950 p-3.5 text-[11px] text-teal-100">
                    {JSON.stringify(params, null, 2)}
                  </pre>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="Estimated Regional Support vs. Cushioning"
                subtitle="Illustrative index derived from local parameters"
                action={<Badge variant="neutral">Parametric Index</Badge>}
              />

              <CardContent>
                <OrthoticProfileChart params={params} height={240} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
