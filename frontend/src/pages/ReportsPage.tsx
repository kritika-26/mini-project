import { useState } from 'react';
import { Download, FileText, Printer } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';
import { REPORT_TEMPLATES_PREVIEW } from '../data/placeholderData';

export function ReportsPage() {
  const [selectedId, setSelectedId] = useState(REPORT_TEMPLATES_PREVIEW[0].id);
  const [annotationDraft, setAnnotationDraft] = useState(
    'Draft annotation area: add protocol observations or orthotic review notes locally before printing.'
  );

  const selectedTemplate =
    REPORT_TEMPLATES_PREVIEW.find((t) => t.id === selectedId) ?? REPORT_TEMPLATES_PREVIEW[0];

  function handleExportTemplateJson() {
    const payload = {
      templateId: selectedTemplate.id,
      title: selectedTemplate.title,
      status: selectedTemplate.status,
      disclaimer: 'Template layout preview only; no measured clinical data attached.',
      researcherNotes: annotationDraft,
      sections: selectedTemplate.sections,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${selectedTemplate.id.toLowerCase()}-template.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <DataDisclaimerBanner
        title="Clinical & Research Report Templates"
        message="These structured templates preview report formatting only. No patient measurements or backend PDF generation services are connected."
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print View
            </Button>
            <Button size="sm" variant="teal" onClick={handleExportTemplateJson}>
              <Download className="h-3.5 w-3.5" />
              Export Template JSON
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Template Selector List */}
        <Card className="lg:col-span-4">
          <CardHeader
            title="Available Templates"
            subtitle="Select a blueprint to preview structure"
          />
          <CardContent className="space-y-3">
            {REPORT_TEMPLATES_PREVIEW.map((tpl) => {
              const active = tpl.id === selectedTemplate.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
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
                    <Badge variant={tpl.status === 'Template Preview' ? 'teal' : 'amber'}>
                      {tpl.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-navy-900">{tpl.title}</p>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{tpl.summary}</p>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Document Preview Pane */}
        <Card className="lg:col-span-8">
          <CardHeader
            title={selectedTemplate.title}
            subtitle={`Blueprint ID: ${selectedTemplate.id} · ${selectedTemplate.estimatedSections} structured sections`}
            action={<Badge variant="amber">Template Preview — No Measured Data</Badge>}
          />
          <CardContent className="space-y-5">
            {/* Simulated Document Sheet */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-teal-700">
                    Plantorix Research Document Blueprint
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-navy-900">
                    {selectedTemplate.title}
                  </h3>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-right text-xs">
                  <p className="text-slate-400">Data Source Status</p>
                  <p className="font-medium text-navy-900">Unconnected / Preview</p>
                </div>
              </div>

              <div className="space-y-3">
                {selectedTemplate.sections.map((section) => (
                  <div
                    key={section.heading}
                    className="rounded-lg border border-slate-200/90 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-navy-900">
                        {section.heading}
                      </h4>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {section.placeholderMetricLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">{section.description}</p>
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="report-notes"
                  className="block text-xs font-semibold text-navy-900"
                >
                  Local Researcher Annotation Draft
                </label>
                <textarea
                  id="report-notes"
                  rows={3}
                  value={annotationDraft}
                  onChange={(e) => setAnnotationDraft(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
