import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Layers, Plus, Search, UserCheck, X } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';
import { INITIAL_SUBJECT_PREVIEWS } from '../data/placeholderData';
import type { SubjectPreviewRecord, SubjectWorkflowStage } from '../types/research';

const STAGE_FILTERS: Array<'All' | SubjectWorkflowStage> = [
  'All',
  'Template Preview',
  'Draft Orthotic Spec',
  'Awaiting Sensor Capture',
];

function stageBadgeVariant(stage: SubjectWorkflowStage): 'teal' | 'navy' | 'neutral' {
  if (stage === 'Template Preview') return 'teal';
  if (stage === 'Draft Orthotic Spec') return 'navy';
  return 'neutral';
}

export function PatientsPage() {
  const [records, setRecords] = useState<SubjectPreviewRecord[]>(INITIAL_SUBJECT_PREVIEWS);
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | SubjectWorkflowStage>('All');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SUBJECT_PREVIEWS[0].id);
  const [showAddModal, setShowAddModal] = useState(false);

  // Local-only modal form state
  const [newCohort, setNewCohort] = useState('Cohort A · Reference Gait');
  const [newMorphology, setNewMorphology] =
    useState<SubjectPreviewRecord['archMorphology']>('Neutral');
  const [newFootLength, setNewFootLength] = useState(265);
  const [newNotes, setNewNotes] = useState('');

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesStage = stageFilter === 'All' || rec.workflowStage === stageFilter;
      const matchesQuery =
        !q ||
        rec.id.toLowerCase().includes(q) ||
        rec.cohortTag.toLowerCase().includes(q) ||
        rec.archMorphology.toLowerCase().includes(q) ||
        rec.studyProtocol.toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [records, searchQuery, stageFilter]);

  const selectedRecord =
    records.find((r) => r.id === selectedId) ?? filteredRecords[0] ?? null;

  function handleAddLocalPreview(e: FormEvent) {
    e.preventDefault();
    const nextNumber = String(records.length + 1).padStart(3, '0');
    const created: SubjectPreviewRecord = {
      id: `PT-LOCAL-${nextNumber}`,
      cohortTag: newCohort.trim() || 'Cohort · Local Entry',
      archMorphology: newMorphology,
      workflowStage: 'Awaiting Sensor Capture',
      footLengthMm: Number(newFootLength) || 260,
      studyProtocol: 'Local Session Draft',
      lastUpdatedLabel: 'Local memory only',
      notes: newNotes.trim() || 'Added in browser state for UI testing (not persisted).',
      isSyntheticPlaceholder: true,
    };
    setRecords((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewNotes('');
    setShowAddModal(false);
  }

  return (
    <div className="space-y-6">
      <DataDisclaimerBanner
        title="Synthetic Participant Directory"
        message="Records below are placeholder entries for interface validation. No EHR or clinical study database is connected, and new entries remain in local browser memory only."
        action={
          <Button variant="teal" size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add Local Preview
          </Button>
        }
      />

      {/* Search & Filter Controls */}
      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by ID, cohort, or morphology..."
              aria-label="Filter placeholder participants"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-navy-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STAGE_FILTERS.map((stage) => {
              const active = stageFilter === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setStageFilter(stage)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-navy-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-navy-900'
                  }`}
                >
                  {stage}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Main Split View: Registry Table + Detail Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader
            title="Research Participant Placeholders"
            subtitle={`Showing ${filteredRecords.length} of ${records.length} synthetic entries`}
            action={<Badge variant="neutral">Synthetic IDs</Badge>}
          />
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Subject ID</th>
                  <th className="px-4 py-3">Cohort</th>
                  <th className="px-4 py-3">Arch Profile</th>
                  <th className="px-4 py-3">Length</th>
                  <th className="px-5 py-3">Workflow Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      No placeholder entries match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((rec) => {
                    const isSelected = selectedRecord?.id === rec.id;
                    return (
                      <tr
                        key={rec.id}
                        onClick={() => setSelectedId(rec.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-teal-50/70'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-navy-900 tabular-nums">
                          {rec.id}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{rec.cohortTag}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{rec.archMorphology}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 tabular-nums">
                          {rec.footLengthMm} mm
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant={stageBadgeVariant(rec.workflowStage)}>
                            {rec.workflowStage}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Inspector Drawer Card */}
        <Card>
          <CardHeader
            title="Participant Preview"
            subtitle="Selected placeholder profile"
            action={
              selectedRecord ? (
                <Badge variant="amber">Synthetic</Badge>
              ) : null
            }
          />
          <CardContent>
            {selectedRecord ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <UserCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy-900 tabular-nums">
                      {selectedRecord.id}
                    </p>
                    <p className="text-xs text-slate-500">{selectedRecord.cohortTag}</p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-100 p-3">
                    <dt className="text-slate-500">Arch Morphology</dt>
                    <dd className="mt-1 font-medium text-navy-900">
                      {selectedRecord.archMorphology}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 p-3">
                    <dt className="text-slate-500">Reference Length</dt>
                    <dd className="mt-1 font-medium text-navy-900 tabular-nums">
                      {selectedRecord.footLengthMm} mm
                    </dd>
                  </div>
                  <div className="col-span-2 rounded-lg border border-slate-100 p-3">
                    <dt className="text-slate-500">Protocol Blueprint</dt>
                    <dd className="mt-1 font-medium text-navy-900">
                      {selectedRecord.studyProtocol}
                    </dd>
                  </div>
                  <div className="col-span-2 rounded-lg border border-slate-100 p-3">
                    <dt className="text-slate-500">Researcher Notes (Placeholder)</dt>
                    <dd className="mt-1 text-slate-700 leading-relaxed">
                      {selectedRecord.notes}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/pressure-analysis">
                    <Button variant="primary" className="w-full justify-center">
                      <Activity className="h-4 w-4" />
                      Open Pressure Analysis
                    </Button>
                  </Link>
                  <Link to="/orthotic-design">
                    <Button variant="secondary" className="w-full justify-center">
                      <Layers className="h-4 w-4" />
                      Configure Orthotic Spec
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Select a row in the table to inspect placeholder details.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Local Preview Entry Modal */}
      {showAddModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-local-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 id="add-local-title" className="text-sm font-semibold text-navy-900">
                  Add Local Preview Entry
                </h2>
                <p className="text-xs text-slate-500">
                  Stored in React memory only — cleared on page refresh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddLocalPreview} className="space-y-4 p-5 text-xs">
              <div>
                <label className="block font-medium text-navy-900">Cohort Label</label>
                <input
                  type="text"
                  value={newCohort}
                  onChange={(e) => setNewCohort(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-navy-900 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-navy-900">Arch Morphology</label>
                  <select
                    value={newMorphology}
                    onChange={(e) =>
                      setNewMorphology(
                        e.target.value as SubjectPreviewRecord['archMorphology']
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-navy-900 focus:border-teal-500 focus:outline-none"
                  >
                    <option value="Neutral">Neutral</option>
                    <option value="Pes Planus (Flat)">Pes Planus (Flat)</option>
                    <option value="Pes Cavus (High)">Pes Cavus (High)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-navy-900">Foot Length (mm)</label>
                  <input
                    type="number"
                    min={180}
                    max={330}
                    value={newFootLength}
                    onChange={(e) => setNewFootLength(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-navy-900 tabular-nums focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-navy-900">Notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Optional local testing note..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-navy-900 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="teal">
                  Add to Local List
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
