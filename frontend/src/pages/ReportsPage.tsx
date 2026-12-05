
import { useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  Loader2,
} from 'lucide-react';
import jsPDF from 'jspdf';

import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardContent,
  CardHeader,
} from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';

import { REPORT_TEMPLATES_PREVIEW } from '../data/placeholderData';
import { useDatasetContext } from '../context/DatasetContext';
import { plantorixApi } from '../services/plantorixApi';

const ORTHOTIC_PARAMETERS = {
  topPercent: 20,
  depthMm: 3,
  baseMm: 8,
};

const COLORS = {
  teal: [13, 148, 136] as [number, number, number],
  dark: [30, 41, 59] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  light: [241, 245, 249] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  warning: [180, 83, 9] as [number, number, number],
};

export function ReportsPage() {
  const { selectedDatasetId, selectedRecording, status } =
    useDatasetContext();

  const [selectedId, setSelectedId] = useState(
    REPORT_TEMPLATES_PREVIEW[0].id
  );

  const [annotationDraft, setAnnotationDraft] = useState(
    'Add research observations or orthotic review notes here.'
  );

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const selectedTemplate =
    REPORT_TEMPLATES_PREVIEW.find((t) => t.id === selectedId) ??
    REPORT_TEMPLATES_PREVIEW[0];

  function formatValue(value: unknown): string {
    if (value === null || value === undefined || value === '') {
      return 'Not available';
    }

    if (typeof value === 'number') {
      return Number.isFinite(value) ? value.toFixed(3) : 'Not available';
    }

    return String(value);
  }

  function addText(
    doc: jsPDF,
    text: string,
    y: number,
    options?: {
      bold?: boolean;
      size?: number;
      color?: [number, number, number];
      indent?: number;
    }
  ): number {
    const margin = 18;
    const pageWidth = doc.internal.pageSize.getWidth();
    const usableWidth = pageWidth - margin * 2;

    const fontSize = options?.size ?? 9;
    const lineHeight = fontSize * 0.52;
    const indent = options?.indent ?? 0;

    doc.setFont('helvetica', options?.bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);

    const lines = doc.splitTextToSize(
      text,
      usableWidth - indent
    );

    if (y + lines.length * lineHeight > 275) {
      doc.addPage();
      y = 22;
    }

    const color = options?.color ?? COLORS.dark;
    doc.setTextColor(color[0], color[1], color[2]);

    doc.text(lines, margin + indent, y);

    return y + lines.length * lineHeight + 3;
  }

  function addSection(
    doc: jsPDF,
    heading: string,
    y: number
  ): number {
    if (y > 255) {
      doc.addPage();
      y = 22;
    }

    y += 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...COLORS.teal);
    doc.text(heading, 18, y);

    y += 3;

    doc.setDrawColor(...COLORS.teal);
    doc.setLineWidth(0.5);
    doc.line(18, y, 192, y);

    return y + 7;
  }

  function addKeyValue(
  doc: jsPDF,
  label: unknown,
  value: unknown,
  y: number
): number {
  return addText(
    doc,
    `${String(label)}: ${formatValue(value)}`,
    y
  );
}

  function addBarChart(
    doc: jsPDF,
    title: string,
    entries: [string, number][],
    y: number
  ): number {
    if (entries.length === 0) {
      return addText(doc, 'No chart data available.', y);
    }

    if (y > 235) {
      doc.addPage();
      y = 22;
    }

    y = addText(doc, title, y, {
      bold: true,
      size: 10,
    });

    const maximum = Math.max(
      ...entries.map(([, value]) => value),
      1
    );

    const chartX = 52;
    const chartWidth = 115;
    const barHeight = 6;
    const gap = 9;

    entries.forEach(([label, value], index) => {
      const currentY = y + index * gap;
      const barWidth = Math.max(
        0,
        (Math.max(0, value) / maximum) * chartWidth
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.dark);
      doc.text(label, 18, currentY + 4);

      doc.setFillColor(...COLORS.light);
      doc.roundedRect(
        chartX,
        currentY,
        chartWidth,
        barHeight,
        1,
        1,
        'F'
      );

      doc.setFillColor(...COLORS.teal);

      if (barWidth > 0) {
        doc.roundedRect(
          chartX,
          currentY,
          barWidth,
          barHeight,
          1,
          1,
          'F'
        );
      }

      doc.setTextColor(...COLORS.muted);
      doc.text(String(value), 172, currentY + 4);
    });

    return y + entries.length * gap + 7;
  }

  function addCoverPage(
    doc: jsPDF,
    datasetId: string,
    side: string
  ) {
    doc.setFillColor(...COLORS.teal);
    doc.rect(0, 0, 210, 75, 'F');

    doc.setTextColor(...COLORS.white);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(30);
    doc.text('PLANTORIX', 20, 32);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(
      'AI-Powered Plantar Pressure Analysis',
      20,
      45
    );
    doc.text(
      'and Orthotic Design System',
      20,
      53
    );

    doc.setTextColor(...COLORS.dark);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(21);
    doc.text('Research Analysis Report', 20, 105);

    doc.setDrawColor(...COLORS.teal);
    doc.setLineWidth(1);
    doc.line(20, 112, 190, 112);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.muted);

    doc.text(`Recording ID: ${datasetId}`, 20, 130);
    doc.text(`Foot Side: ${side}`, 20, 140);
    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      20,
      150
    );

    doc.setFillColor(...COLORS.light);
    doc.roundedRect(20, 175, 170, 48, 3, 3, 'F');

    doc.setTextColor(...COLORS.dark);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);


    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);
    doc.text(
      'Research and demonstration purposes only',
      20,
      265
    );

    doc.addPage();
  }

  async function handleDownloadReport() {
    if (status !== 'connected' || !selectedDatasetId) {
      setError(
        'Connect the Plantorix backend before generating a report.'
      );
      return;
    }

    setGenerating(true);
    setError('');

    try {
      const [
        summary,
        ml,
        validation,
        steps,
        orthotic,
      ] = await Promise.all([
        plantorixApi.getSummary(selectedDatasetId),
        plantorixApi.getMLAnalysis(selectedDatasetId),
        plantorixApi.getValidation(selectedDatasetId),
        plantorixApi.getSteps(selectedDatasetId),
        plantorixApi.getOrthoticDesign(
          selectedDatasetId,
          ORTHOTIC_PARAMETERS
        ),
      ]);

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const side = summary.side === 'L' ? 'Left Foot' : 'Right Foot';

      addCoverPage(doc, summary.dataset_id, side);

      let y = 22;

      // Report introduction
      y = addSection(doc, 'Report Overview', y);

      y = addText(
        doc,
        'This document presents the analysis of the selected plantar pressure recording using the Plantorix research prototype. It combines recording information, pressure data checks, exploratory machine learning, step analysis and prototype orthotic design outputs.',
        y
      );

      y = addText(
        doc,
        `Selected Recording: ${summary.dataset_id} | ${side}`,
        y,
        { bold: true }
      );

      // 1. Recording Information
      y = addSection(doc, '1. Recording Information', y);

      const recordingDetails = [
        ['Dataset ID', summary.dataset_id],
        ['Participant', summary.participant],
        ['Recording Take', summary.take],
        ['Foot Side', side],
        ['Filename', summary.filename],
        ['Total Frames', summary.frame_count],
        ['Sensor Count', summary.sensor_count],
        ['Available Columns', summary.column_count],
      ];

      for (const [label, value] of recordingDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      // 2. Pressure Summary
      y = addSection(doc, '2. Pressure Data Summary', y);

      const pressureDetails = [
        ['Minimum Recorded Value', summary.value_min],
        ['Maximum Recorded Value', summary.value_max],
        ['Measurement Label', summary.value_label],
        ['Missing Values', summary.missing_values],
        [
          'Sensor Layout Verified',
          summary.sensor_layout_verified ? 'Yes' : 'No',
        ],
        [
          'SumP Column Available',
          summary.has_sump ? 'Yes' : 'No',
        ],
      ];

      for (const [label, value] of pressureDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      if (summary.known_issue) {
        y = addText(
          doc,
          `Known Data Issue: ${summary.known_issue}`,
          y,
          { color: COLORS.warning }
        );
      }

      // 3. ML Analysis
      y = addSection(doc, '3. Machine Learning Analysis', y);

      const mlDetails = [
        ['Model', ml.model],
        ['Model Version', ml.model_version],
        [
          'Assigned Cluster',
          `${ml.cluster_label} (ID ${ml.cluster_id})`,
        ],
        ['Cluster Size', ml.cluster_size],
        ['Recordings Used', ml.recordings_used],
        ['Features Analysed', ml.feature_count],
        ['Frames Analysed', ml.frames_analysed],
        ['Silhouette Score', ml.silhouette_score],
        [
          'Distance to Cluster Centre',
          ml.distance_to_cluster_center,
        ],
      ];

      for (const [label, value] of mlDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      y = addText(
        doc,
        `Interpretation: ${ml.interpretation}`,
        y
      );

      const clusterEntries = Object.entries(
        ml.cluster_distribution
      ).map(([cluster, count]) => [
        `Cluster ${cluster}`,
        Number(count),
      ] as [string, number]);

      y = addBarChart(
        doc,
        'Cluster Distribution',
        clusterEntries,
        y
      );

      y = addText(
        doc,
        'The chart represents the distribution of recordings across the model clusters. Cluster membership indicates similarity in the analysed features and is not a medical classification.',
        y,
        { size: 8, color: COLORS.muted }
      );

      // 4. Dataset Validation
      y = addSection(doc, '4. Dataset Validation', y);

      const validationDetails = [
        ['Rows', validation.rows],
        ['Columns', validation.columns],
        ['Sensor Channels', validation.sensor_channels],
        ['Missing Values', validation.missing_values],
        [
          'SumP Available',
          validation.sump_check.available ? 'Yes' : 'No',
        ],
        [
          'SumP Matches Exactly',
          validation.sump_check.matches_exactly === null
            ? 'Not checked'
            : validation.sump_check.matches_exactly
              ? 'Yes'
              : 'No',
        ],
        [
          'Maximum SumP Difference',
          validation.sump_check.max_abs_difference,
        ],
      ];

      for (const [label, value] of validationDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      if (validation.warnings.length > 0) {
        y = addText(
          doc,
          'Validation Warnings',
          y,
          { bold: true }
        );

        for (const warning of validation.warnings) {
          y = addText(
            doc,
            `• ${warning}`,
            y,
            { color: COLORS.warning }
          );
        }
      } else {
        y = addText(
          doc,
          'No validation warnings were returned by the backend.',
          y,
          { color: COLORS.teal }
        );
      }

      // 5. Step Analysis
      y = addSection(doc, '5. Step Analysis', y);

      const stepDetails = [
        ['Detected Steps', steps.steps.length],
        ['Complete Steps', steps.stats.complete_steps],
        [
          'Median Frames per Step',
          steps.stats.median_frames,
        ],
        [
          'Frame Variation',
          steps.stats.frames_variation_pct === null
            ? 'Not available'
            : `${steps.stats.frames_variation_pct}%`,
        ],
        [
          'Median Pattern Distance',
          steps.stats.median_pattern_distance,
        ],
        ['Analysis Method', steps.method],
      ];

      for (const [label, value] of stepDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      if (steps.notes.length > 0) {
        y = addText(
          doc,
          'Step Analysis Notes',
          y,
          { bold: true }
        );

        for (const note of steps.notes) {
          y = addText(doc, `• ${note}`, y);
        }
      }

      // 6. Orthotic Design
      y = addSection(doc, '6. Orthotic Design Summary', y);

      const designDetails = [
        ['Dataset', orthotic.dataset_id],
        ['Foot Side', orthotic.side],
        ['Selected Pressure Sensors', orthotic.selected_count],
        [
          'Insole Length',
          `${orthotic.dimensions_mm.length} mm`,
        ],
        [
          'Insole Width',
          `${orthotic.dimensions_mm.width} mm`,
        ],
        [
          'Thickness',
          `${orthotic.dimensions_mm.thickness} mm`,
        ],
        [
          'Pressure Selection',
          `${orthotic.parameters.top_percent}%`,
        ],
        [
          'Relief Depth',
          `${orthotic.parameters.relief_depth_mm} mm`,
        ],
        [
          'Base Thickness',
          `${orthotic.parameters.base_thickness_mm} mm`,
        ],
        ['Pressure Zones', orthotic.zones.length],
      ];

      for (const [label, value] of designDetails) {
        y = addKeyValue(doc, label, value, y);
      }

      if (orthotic.zones.length > 0) {
        y = addText(
          doc,
          'Identified Pressure Zones',
          y,
          { bold: true }
        );

        for (const zone of orthotic.zones) {
          y = addText(
            doc,
            `${zone.id} | Position: ${zone.position_along_insole} | Peak Value: ${formatValue(zone.peak_value)} | Sensors: ${zone.sensor_indices.join(', ')}`,
            y
          );
        }
      }

      if (orthotic.warnings.length > 0) {
        y = addText(
          doc,
          'Design Warnings',
          y,
          { bold: true, color: COLORS.warning }
        );

        for (const warning of orthotic.warnings) {
          y = addText(
            doc,
            `• ${warning}`,
            y,
            { color: COLORS.warning }
          );
        }
      }

      y = addText(
        doc,
        `Design Note: ${orthotic.disclaimer}`,
        y,
        { size: 8, color: COLORS.muted }
      );

      // 7. Researcher Annotations
      y = addSection(doc, '7. Researcher Annotations', y);

      y = addText(
        doc,
        annotationDraft.trim() || 'No annotations provided.',
        y
      );

      // 8. Disclaimer
      y = addSection(doc, '8. Research Disclaimer', y);

      y = addText(
        doc,
        'This report is generated for research and demonstration purposes. Machine learning clusters represent exploratory similarities in the analysed pressure features. They are not medical diagnoses, diabetes predictions, clinical risk scores or validated treatment recommendations.',
        y
      );

      y = addText(
        doc,
        'Orthotic design parameters and dimensions are prototype outputs. They require appropriate biomechanical, material, fit, safety and clinical validation before any real-world use.',
        y
      );

      y = addText(
        doc,
        `Selected Report Template: ${selectedTemplate.title}`,
        y + 5,
        { bold: true }
      );

      // Page headers and footers
      const pageCount = doc.getNumberOfPages();

      for (let page = 2; page <= pageCount; page++) {
        doc.setPage(page);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.teal);

        doc.text('PLANTORIX | RESEARCH ANALYSIS', 18, 12);

        doc.setDrawColor(...COLORS.light);
        doc.line(18, 15, 192, 15);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.muted);

        doc.text(
          `Dataset: ${summary.dataset_id}`,
          18,
          287
        );

        doc.text(
          `Page ${page} of ${pageCount}`,
          192,
          287,
          { align: 'right' }
        );
      }

      doc.save(
        `Plantorix_Research_Report_${selectedDatasetId}.pdf`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate the report. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <DataDisclaimerBanner
        title="Plantorix Research Reports"
        message="Generate a research PDF containing live recording, machine learning, validation, step analysis and orthotic design results."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" />
              Print View
            </Button>

            <Button
              size="sm"
              variant="teal"
              onClick={handleDownloadReport}
              disabled={
                generating ||
                status !== 'connected' ||
                !selectedRecording
              }
            >
              {generating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {generating ? 'Generating...' : 'Download PDF Report'}
            </Button>
          </div>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
          Currently Selected Recording
        </p>

        {selectedRecording ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {selectedRecording.dataset_id}
              </p>

              <p className="text-xs text-slate-600">
                Participant {selectedRecording.participant} · Take{' '}
                {selectedRecording.take} ·{' '}
                {selectedRecording.side === 'L' ? 'Left Foot' : 'Right Foot'}
              </p>
            </div>

            <Badge variant={status === 'connected' ? 'teal' : 'amber'}>
              {status === 'connected' ? 'Backend Connected' : status}
            </Badge>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-600">
            No recording selected.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader
            title="Available Templates"
            subtitle="Select a report format"
          />

          <CardContent className="space-y-3">
            {REPORT_TEMPLATES_PREVIEW.map((tpl) => {
              const active = tpl.id === selectedId;

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-teal-500 bg-teal-50/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-teal-700' : 'text-slate-400'
                        }`}
                      />

                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {tpl.category}
                      </span>
                    </div>

                    <Badge variant="teal">{tpl.status}</Badge>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-navy-900">
                    {tpl.title}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {tpl.summary}
                  </p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader
            title={selectedTemplate.title}
            subtitle="Live research report preview"
            action={<Badge variant="teal">PDF Export Available</Badge>}
          />

          <CardContent className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                Plantorix Research Document
              </p>

              <h3 className="mt-2 text-lg font-semibold text-navy-900">
                {selectedTemplate.title}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                A structured research report using live backend responses
                for the currently selected recording.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  'Report Overview',
                  'Recording Information',
                  'Pressure Data Summary',
                  'Machine Learning Analysis',
                  'Dataset Validation',
                  'Step Analysis',
                  'Orthotic Design Summary',
                  'Researcher Annotations',
                  'Research Disclaimer',
                ].map((section, index) => (
                  <div
                    key={section}
                    className="rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <p className="text-xs font-semibold text-navy-900">
                      {index + 1}. {section}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="report-notes"
                  className="block text-xs font-semibold text-navy-900"
                >
                  Researcher Annotations
                </label>

                <textarea
                  id="report-notes"
                  rows={4}
                  value={annotationDraft}
                  onChange={(e) => setAnnotationDraft(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
                  placeholder="Enter research observations..."
                />
              </div>

              <p className="mt-4 text-xs text-slate-500">
                The PDF includes live backend results, a cluster
                distribution chart, structured research sections and
                report pagination. Template selection changes the
                report title.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
