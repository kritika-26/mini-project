
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cpu,
  FileText,
  Layers,
  Users,
} from 'lucide-react';
import { useDatasetContext } from '../context/DatasetContext';
import { GaitCycleChart } from '../components/charts/GaitCycleChart';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataDisclaimerBanner } from '../components/ui/DataDisclaimerBanner';
import { StatCard } from '../components/ui/StatCard';
import {
  INITIAL_SUBJECT_PREVIEWS,
  PLANTAR_ZONES_PREVIEW,
  REPORT_TEMPLATES_PREVIEW,
} from '../data/placeholderData';

export function OverviewPage() {
  const [showEmptyChart, setShowEmptyChart] = useState(false);

  const { status, health } = useDatasetContext();

  const isConnected = status === 'connected';
  const isChecking = status === 'checking';

  const recordingCount = health?.recordings_found ?? 0;

  const modules = [
    {
      title: 'Patients Registry',
      description: 'Browse synthetic participant placeholders and test local-only intake forms.',
      to: '/patients',
      icon: Users,
      status: 'Local State Only',
    },
    {
      title: 'Pressure Analysis',
      description: 'Inspect the plantar map, stance-phase curves, and dataset recordings.',
      to: '/pressure-analysis',
      icon: Activity,
      status: 'Research Preview',
    },
    {
      title: 'Orthotic Design',
      description: 'Adjust arch height, heel cup depth, posting angle, and stiffness zones.',
      to: '/orthotic-design',
      icon: Layers,
      status: 'Parametric UI',
    },
    {
      title: 'Reports',
      description: 'Preview biomechanics and orthotic specification templates.',
      to: '/reports',
      icon: FileText,
      status: 'Template Preview',
    },
  ];

  return (
    <div className="space-y-6">
      <DataDisclaimerBanner
        title={
          isConnected
            ? 'Plantorix Research Interface (Backend Connected)'
            : isChecking
              ? 'Plantorix Research Interface (Connecting)'
              : 'Plantorix Research Interface (Offline Mode)'
        }
        message={
          isConnected
            ? `Backend API connected successfully. ${recordingCount} dataset recordings discovered. No live pressure mat or clinical database is connected. The chart below is an illustrative reference, not measured patient data.`
            : isChecking
              ? 'Checking the backend API connection. Dataset information will appear when the connection is established.'
              : 'Backend API is unavailable. The interface may display local sample data. No live pressure mat or clinical database is connected.'
        }
      />

      {/* Workspace Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Dataset Recordings"
          value={
            isConnected
              ? `${recordingCount}`
              : isChecking
                ? 'Checking...'
                : 'Unavailable'
          }
          helperText={
            isConnected
              ? 'Recordings discovered by the backend API'
              : 'Waiting for backend connection'
          }
          badgeText={
            isConnected ? 'Connected' : isChecking ? 'Checking' : 'Offline'
          }
          badgeVariant={isConnected ? 'teal' : isChecking ? 'neutral' : 'amber'}
          icon={Activity}
        />

        <StatCard
          label="Subject Templates"
          value={`${INITIAL_SUBJECT_PREVIEWS.length} Synthetic`}
          helperText="Sample participant layouts in local memory"
          badgeText="Placeholder"
          badgeVariant="neutral"
          icon={Users}
        />

        <StatCard
          label="Anatomical Mask"
          value={`${PLANTAR_ZONES_PREVIEW.length} Zones`}
          helperText="Hallux, toes, M1–M5, midfoot, heel"
          badgeText="Preview"
          badgeVariant="teal"
          icon={Cpu}
        />

        <StatCard
          label="Report Blueprints"
          value={`${REPORT_TEMPLATES_PREVIEW.length} Templates`}
          helperText="Structured clinical-research layouts"
          badgeText="Ready"
          badgeVariant="navy"
          icon={FileText}
        />
      </div>

      {/* Main Analytics + Module Launcher */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Stance-Phase Load Trajectory (Template Preview)"
            subtitle="Illustrative relative load index across 0–100% stance phase — synthetic reference curve"
            action={
              <div className="flex items-center gap-2">
                <Badge variant={showEmptyChart ? 'neutral' : 'teal'}>
                  {showEmptyChart ? 'Unloaded State' : 'Illustrative Curve'}
                </Badge>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowEmptyChart((prev) => !prev)}
                >
                  {showEmptyChart ? 'Show Sample Curve' : 'Preview Empty State'}
                </Button>
              </div>
            }
          />
          <CardContent>
            <GaitCycleChart emptyState={showEmptyChart} height={290} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Platform Modules"
            subtitle="Navigate to interactive research workspaces"
          />
          <CardContent className="space-y-3">
            {modules.map((mod) => {
              const Icon = mod.icon;

              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="group flex items-start justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/50 p-3.5 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-navy-800 shadow-xs ring-1 ring-slate-200 group-hover:text-teal-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-navy-900">
                          {mod.title}
                        </p>
                        <span className="text-[10px] font-medium text-teal-700">
                          {mod.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {mod.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
