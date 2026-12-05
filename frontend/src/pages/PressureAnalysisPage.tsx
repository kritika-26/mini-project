
import { useEffect, useState } from 'react';
import { Activity, Database, Gauge, Layers, Footprints } from 'lucide-react';

import { useDatasetContext } from '../context/DatasetContext';
import { plantorixApi } from '../services/plantorixApi';

import type {
  FrameAnalysis,
  RecordingSummary,
  LayoutResponse,
} from '../types/research';

import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';
import type { MLAnalysisResponse } from '../types/research';

export function PressureAnalysisPage() {
  const {
    status,
    errorMessage,
    recordings,
    selectedDatasetId,
    setSelectedDatasetId,
    selectedRecording,
  } = useDatasetContext();

  const [mlAnalysis, setMlAnalysis] =
  useState<MLAnalysisResponse | null>(null);

const [mlLoading, setMlLoading] = useState(false);
const [mlError, setMlError] = useState<string | null>(null);

  const [summary, setSummary] = useState<RecordingSummary | null>(null);
  const [frame, setFrame] = useState<FrameAnalysis | null>(null);
  const [layout, setLayout] = useState<LayoutResponse | null>(null);

  const [frameIndex, setFrameIndex] = useState(0);

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [frameLoading, setFrameLoading] = useState(false);
  const [layoutLoading, setLayoutLoading] = useState(false);

  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [frameError, setFrameError] = useState<string | null>(null);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  // Change recording and reset frame navigation.
  function handleDatasetChange(datasetId: string) {
    setSelectedDatasetId(datasetId);
    setFrameIndex(0);
  }

  // Fetch summary for the selected recording.
  useEffect(() => {
    if (status !== 'connected' || !selectedDatasetId) return;

    let cancelled = false;

    async function loadSummary() {
      setSummaryLoading(true);
      setSummaryError(null);
      setSummary(null);

      try {
        const result = await plantorixApi.getSummary(selectedDatasetId);

        if (!cancelled) {
          setSummary(result);
          setFrameIndex(0);
        }
      } catch (error) {
        if (!cancelled) {
          setSummaryError(
            error instanceof Error
              ? error.message
              : 'Could not load recording summary.'
          );
        }
      } finally {
        if (!cancelled) {
          setSummaryLoading(false);
        }
      }
    }

    void loadSummary();

    return () => {
      cancelled = true;
    };
  }, [selectedDatasetId, status]);

  // Fetch actual sensor readings for the selected frame.
  useEffect(() => {
    if (status !== 'connected' || !selectedDatasetId) return;

    let cancelled = false;

    async function loadFrame() {
      setFrameLoading(true);
      setFrameError(null);
      setFrame(null);

      try {
        const result = await plantorixApi.getFrame(
          selectedDatasetId,
          frameIndex
        );

        if (!cancelled) {
          setFrame(result);
        }
      } catch (error) {
        if (!cancelled) {
          setFrameError(
            error instanceof Error
              ? error.message
              : 'Could not load pressure frame.'
          );
        }
      } finally {
        if (!cancelled) {
          setFrameLoading(false);
        }
      }
    }

    void loadFrame();

    return () => {
      cancelled = true;
    };
  }, [selectedDatasetId, frameIndex, status]);

  // Fetch sensor coordinates for the selected foot.
  useEffect(() => {
    if (status !== 'connected' || !selectedRecording) return;

    let cancelled = false;

    async function loadLayout() {
      setLayout(null);
      setLayoutError(null);
      setLayoutLoading(true);

      try {
        const side = selectedRecording!.side === 'R' ? 'R' : 'L';
        const result = await plantorixApi.getLayout(side);

        if (!cancelled) {
          setLayout(result);
        }
      } catch (error) {
        if (!cancelled) {
          setLayoutError(
            error instanceof Error
              ? error.message
              : 'Could not load sensor layout.'
          );
        }
      } finally {
        if (!cancelled) {
          setLayoutLoading(false);
        }
      }
    }

    void loadLayout();

    return () => {
      cancelled = true;
    };
  }, [selectedRecording?.side, status]);

  useEffect(() => {
  if (status !== 'connected' || !selectedDatasetId) return;

  let cancelled = false;

  async function loadMLAnalysis() {
    setMlLoading(true);
    setMlError(null);
    setMlAnalysis(null);

    try {
      const result =
        await plantorixApi.getMLAnalysis(selectedDatasetId);

      if (!cancelled) {
        setMlAnalysis(result);
      }
    } catch (error) {
      if (!cancelled) {
        setMlError(
          error instanceof Error
            ? error.message
            : 'Could not load ML analysis.'
        );
      }
    } finally {
      if (!cancelled) {
        setMlLoading(false);
      }
    }
  }

  void loadMLAnalysis();

  return () => {
    cancelled = true;
  };
}, [selectedDatasetId, status]);

  // Calculate values for the selected frame.
  const sensorValues = frame?.values ?? [];
  const maximumValue = Math.max(1, ...sensorValues);

  const maximumFrameIndex = Math.max(
    0,
    (summary?.frame_count ?? 1) - 1
  );

  // Convert a sensor value into a colour intensity.
  function getSensorOpacity(value: number) {
    return 0.15 + (value / maximumValue) * 0.85;
  }

  return (
    <div className="space-y-6">

      <DataDisclaimerBanner
        title="Dataset-Based Pressure Analysis"
        message="Sensor values are retrieved from the selected research dataset. Sensor positions are based on a statistically supported mapping, not physical confirmation by the dataset authors. These measurements are not a clinical diagnosis."
      />

      {/* Recording Selection */}
      <Card>
        <CardHeader
          title="Recording Selection"
          subtitle="Choose an actual recording discovered by the Plantorix backend"
          action={<Badge variant="teal">Backend Dataset</Badge>}
        />

        <CardContent className="space-y-4">
          <div>
            <label
              htmlFor="dataset-select"
              className="mb-2 block text-xs font-medium text-slate-600"
            >
              Select Dataset Recording
            </label>

            <select
              id="dataset-select"
              value={selectedDatasetId}
              onChange={(e) => handleDatasetChange(e.target.value)}
              disabled={status !== 'connected'}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-teal-500 focus:outline-none"
            >
              {recordings.map((recording) => (
                <option
                  key={recording.dataset_id}
                  value={recording.dataset_id}
                >
                  {recording.dataset_id} — Participant {recording.participant} —{' '}
                  {recording.side === 'L' ? 'Left' : 'Right'} Foot
                </option>
              ))}
            </select>
          </div>

          {selectedRecording && (
            <div className="flex flex-wrap gap-3 text-xs text-slate-600">
              <span>
                Participant: {selectedRecording.participant}
              </span>
              <span>Take: {selectedRecording.take}</span>
              <span>
                Side:{' '}
                {selectedRecording.side === 'L'
                  ? 'Left'
                  : selectedRecording.side === 'R'
                    ? 'Right'
                    : selectedRecording.side}
              </span>
            </div>
          )}

          {status !== 'connected' && (
            <p className="text-xs text-amber-700">
              {errorMessage ?? 'Backend connection is not available.'}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recording Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Database className="h-4 w-4" />
              <span className="text-xs">Total Frames</span>
            </div>

            <p className="mt-2 text-2xl font-semibold text-navy-900">
              {summaryLoading ? '...' : summary?.frame_count ?? '--'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Layers className="h-4 w-4" />
              <span className="text-xs">Sensor Channels</span>
            </div>

            <p className="mt-2 text-2xl font-semibold text-navy-900">
              {summaryLoading ? '...' : summary?.sensor_count ?? '--'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Activity className="h-4 w-4" />
              <span className="text-xs">Current Frame</span>
            </div>

            <p className="mt-2 text-2xl font-semibold text-navy-900">
              {frame ? frame.frame_index : '--'}
            </p>
          </CardContent>
        </Card>

      </div>


{/* AI Pressure Pattern Analysis */}
<Card>
  <CardHeader
    title="AI Pressure Pattern Analysis"
    subtitle="Exploratory machine-learning analysis of the selected recording"
    action={
      <Badge variant={mlAnalysis ? 'teal' : 'neutral'}>
        {mlLoading
          ? 'Analysing...'
          : mlAnalysis
            ? 'ML Analysis Complete'
            : 'Awaiting Analysis'}
      </Badge>
    }
  />

  <CardContent className="space-y-4">
    {mlLoading && (
      <p className="py-5 text-center text-sm text-slate-500">
        Analysing pressure patterns using the trained K-Means model...
      </p>
    )}

    {mlError && (
      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
        ML Analysis Error: {mlError}
      </p>
    )}

    {mlAnalysis && (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Pattern Group</p>
            <p className="mt-1 text-lg font-semibold text-navy-900">
              {mlAnalysis.cluster_label}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">ML Algorithm</p>
            <p className="mt-1 text-lg font-semibold text-navy-900">
              {mlAnalysis.model}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Frames Analysed</p>
            <p className="mt-1 text-lg font-semibold text-navy-900">
              {mlAnalysis.frames_analysed}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Features Extracted</p>
            <p className="mt-1 text-lg font-semibold text-navy-900">
              {mlAnalysis.feature_count}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-500">
              Recordings in Group
            </p>
            <p className="mt-1 text-xl font-semibold text-navy-900">
              {mlAnalysis.cluster_size}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-500">
              Training Recordings
            </p>
            <p className="mt-1 text-xl font-semibold text-navy-900">
              {mlAnalysis.recordings_used}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-xs text-slate-500">
              Silhouette Score
            </p>
            <p className="mt-1 text-xl font-semibold text-navy-900">
              {mlAnalysis.silhouette_score == null
                ? 'N/A'
                : mlAnalysis.silhouette_score.toFixed(3)}
            </p>
          </div>
        </div>


<div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4">
  <div>
    <h3 className="text-sm font-semibold text-gray-900">
      Cluster Distribution
    </h3>
    <p className="text-xs text-slate-500 mt-1">
      Distribution of training recordings across pressure pattern groups
    </p>
  </div>

  <div className="space-y-4">
    {Object.entries(mlAnalysis.cluster_distribution)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([cluster, count]) => {
        const percentage =
          mlAnalysis.recordings_used > 0
            ? (count / mlAnalysis.recordings_used) * 100
            : 0;

        return (
          <div key={cluster} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-800">
                Pressure Pattern Group {Number(cluster) + 1}
              </span>
              <span className="text-slate-500">
                {count} recordings ({percentage.toFixed(1)}%)
              </span>
            </div>

            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
  </div>
</div>


<div className="rounded-xl border border-slate-200 p-5 space-y-4">
  <div>
    <h3 className="text-base font-semibold text-gray-900">
      How AI Analysis Works
    </h3>
    <p className="text-sm text-gray-600 mt-1">
      Understanding the machine-learning process behind this result
    </p>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-gray-900">
        1. Data Processing
      </p>
      <p className="text-sm text-gray-600 mt-2">
        Pressure readings from 32 sensor channels are normalised to represent
        each sensor's relative contribution to total pressure.
      </p>
    </div>

    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-gray-900">
        2. Feature Extraction
      </p>
      <p className="text-sm text-gray-600 mt-2">
        Three statistical features are extracted from every sensor:
        median, 90th percentile and standard deviation, producing 96 features.
      </p>
    </div>

    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-gray-900">
        3. K-Means Clustering
      </p>
      <p className="text-sm text-gray-600 mt-2">
        The trained unsupervised learning model groups recordings with
        similar pressure-distribution features into three clusters.
      </p>
    </div>

    <div className="rounded-lg bg-slate-50 p-4">
      <p className="text-sm font-semibold text-gray-900">
        4. Model Evaluation
      </p>
      <p className="text-sm text-gray-600 mt-2">
        The Silhouette Score evaluates how well-separated the clusters are.
        It ranges from -1 to +1; higher values generally indicate better
        cluster separation.
      </p>
    </div>
  </div>

  <div className="rounded-lg bg-teal-50 border border-teal-100 p-4">
    <p className="text-sm font-semibold text-teal-900">
      Current Model Performance
    </p>
    <p className="text-sm text-teal-800 mt-1">
      {mlAnalysis.model} · Silhouette Score:{" "}
      {mlAnalysis.silhouette_score !== null
        ? mlAnalysis.silhouette_score.toFixed(3)
        : "N/A"}
    </p>
    <p className="text-xs text-teal-700 mt-2">
      This score measures cluster separation, not clinical accuracy or
      diagnostic performance.
    </p>
  </div>
</div>




        <div className="rounded-lg border border-teal-100 bg-teal-50 p-4">
          <p className="text-sm font-semibold text-navy-900">
            Pattern Interpretation
          </p>
          <p className="mt-1 text-sm text-slate-700">
            {mlAnalysis.interpretation}
          </p>
        </div>

        <p className="text-xs text-slate-500">
          Foot: {mlAnalysis.side_label} | Model version:{' '}
          {mlAnalysis.model_version}
        </p>

        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          {mlAnalysis.disclaimer}
        </p>
      </>
    )}
  </CardContent>
</Card>


      {summaryError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Summary Error: {summaryError}
        </div>
      )}

      {/* Frame Navigation */}
      <Card>
        <CardHeader
          title="Pressure Frame Navigation"
          subtitle="Move through the actual frames of the selected recording"
          action={<Badge variant="teal">Frame Data</Badge>}
        />

        <CardContent className="space-y-4">

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Frame: {frameIndex}
            </span>

            <span className="text-xs text-slate-500">
              Total: {summary?.frame_count ?? '--'}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={maximumFrameIndex}
            step={1}
            value={Math.min(frameIndex, maximumFrameIndex)}
            disabled={!summary || summary.frame_count <= 1}
            onChange={(e) => setFrameIndex(Number(e.target.value))}
            className="w-full accent-teal-600"
          />

          <div className="flex items-center justify-between">
            <Button
              size="sm"
              variant="secondary"
              disabled={frameIndex <= 0 || frameLoading}
              onClick={() =>
                setFrameIndex((prev) => Math.max(0, prev - 1))
              }
            >
              Previous Frame
            </Button>

            <Button
              size="sm"
              variant="secondary"
              disabled={frameIndex >= maximumFrameIndex || frameLoading}
              onClick={() =>
                setFrameIndex((prev) =>
                  Math.min(maximumFrameIndex, prev + 1)
                )
              }
            >
              Next Frame
            </Button>
          </div>

        </CardContent>
      </Card>

      {/* Sensor Positional Visualisation */}
      <Card>
        <CardHeader
          title="32-Sensor Positional Map"
          subtitle="Sensor positions and values for the selected foot and frame"
          action={
            <Badge variant={layout ? 'teal' : 'neutral'}>
              {layout
                ? `${layout.sensors.length} Sensors Mapped`
                : 'Layout Loading'}
            </Badge>
          }
        />

        <CardContent className="space-y-4">

          {layoutLoading && (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading sensor coordinates...
            </p>
          )}

          {layoutError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Layout Error: {layoutError}
            </p>
          )}

          {!layoutLoading && layout && (
            <>
              <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
                <Footprints className="h-4 w-4 text-teal-700" />
                {layout.side === 'L' ? 'Left Foot' : 'Right Foot'} Sensor Map
              </div>

              <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-slate-50 p-3">

                <svg
                  viewBox={`0 0 ${layout.width} ${layout.height}`}
                  width="100%"
                  role="img"
                  aria-label={`${layout.side === 'L' ? 'Left' : 'Right'} foot sensor position map`}
                  className="mx-auto max-h-[620px]"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {layout.sensors.map((sensor) => {
                    const value = sensorValues[sensor.csv_index] ?? 0;
                    const opacity = getSensorOpacity(value);
                    const hasFrame = Boolean(frame);

                    return (
                      <g key={sensor.csv_index}>
                        <circle
                          cx={sensor.x}
                          cy={sensor.y}
                          r={layout.radius}
                          fill={hasFrame ? '#0d9488' : '#94a3b8'}
                          fillOpacity={hasFrame ? opacity : 0.35}
                          stroke="#0f766e"
                          strokeWidth="2"
                        />

                        <text
                          x={sensor.x}
                          y={sensor.y - 3}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="13"
                          fontWeight="600"
                          fill="#0f172a"
                        >
                          {sensor.label}
                        </text>

                        <text
                          x={sensor.x}
                          y={sensor.y + 12}
                          textAnchor="middle"
                          fontSize="9"
                          fill="#334155"
                        >
                          {hasFrame ? value.toFixed(1) : `S${sensor.csv_index}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>

              </div>

              {/* Colour Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-slate-400" />
                  No frame data
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-teal-200" />
                  Lower value
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-teal-700" />
                  Higher value
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-medium text-navy-900">
                  Mapping Method
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  {layout.mapping}
                </p>

                <p className="mt-2 text-xs text-amber-700">
                  Research limitation: {layout.limits}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Mapping status: {layout.status}
                </p>
              </div>
            </>
          )}

        </CardContent>
      </Card>

      {/* Actual Sensor Readings */}
      <Card>
        <CardHeader
          title="Individual Sensor Readings"
          subtitle="Actual values retrieved from the selected recording and frame"
          action={
            <Badge variant={frame ? 'teal' : 'neutral'}>
              {frame
                ? `${sensorValues.length} Channels Loaded`
                : 'Waiting for Data'}
            </Badge>
          }
        />

        <CardContent>

          {frameLoading && (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading sensor readings...
            </p>
          )}

          {frameError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {frameError}
            </p>
          )}

          {!frameLoading && frame && (
            <div className="space-y-5">

              {/* Frame Statistics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Mean</p>
                  <p className="mt-1 text-lg font-semibold">
                    {frame.mean.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Maximum</p>
                  <p className="mt-1 text-lg font-semibold">
                    {frame.max.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Minimum</p>
                  <p className="mt-1 text-lg font-semibold">
                    {frame.min.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Total</p>
                  <p className="mt-1 text-lg font-semibold">
                    {frame.total.toFixed(2)}
                  </p>
                </div>

              </div>

              {/* Individual Values */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-navy-900">
                    Sensor Values
                  </h3>

                  <span className="text-xs text-slate-500">
                    Unit: {frame.value_label}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                  {sensorValues.map((value, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-600">
                          Sensor {index}
                        </span>

                        {index === frame.max_sensor_index && (
                          <Badge variant="teal">Maximum</Badge>
                        )}
                      </div>

                      <p className="text-lg font-semibold text-navy-900">
                        {value.toFixed(2)}
                      </p>

                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-teal-600"
                          style={{
                            width: `${Math.max(
                              0,
                              Math.min(100, (value / maximumValue) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}

                </div>
              </div>

              {/* Layout Status */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
                  <Gauge className="h-4 w-4 text-teal-700" />
                  Sensor Layout Verification
                </div>

                <p className="mt-1 text-xs text-slate-600">
                  {frame.sensor_layout_verified
                    ? 'The backend reports this sensor layout as verified.'
                    : 'The proposed sensor mapping is supported by research analysis but has not been physically verified or confirmed by the dataset authors.'}
                </p>
              </div>

              {frame.note && (
                <p className="text-xs text-slate-500">
                  Backend note: {frame.note}
                </p>
              )}

            </div>
          )}

        </CardContent>
      </Card>

    </div>
  );
}
