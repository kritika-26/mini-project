import {
  Activity,
  FileText,
  Layers,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  id: 'overview' | 'patients' | 'pressure-analysis' | 'orthotic-design' | 'reports';
  label: string;
  path: string;
  subtitle: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    path: '/overview',
    subtitle: 'Platform workspace summary and module readiness',
    icon: LayoutDashboard,
  },
  {
    id: 'patients',
    label: 'Patients',
    path: '/patients',
    subtitle: 'Research participant registry & morphology profiles',
    icon: Users,
  },
  {
    id: 'pressure-analysis',
    label: 'Pressure Analysis',
    path: '/pressure-analysis',
    subtitle: 'Plantar zone distribution, stance curves & CSV inspection',
    icon: Activity,
  },
  {
    id: 'orthotic-design',
    label: 'Orthotic Design',
    path: '/orthotic-design',
    subtitle: 'Parametric insole geometry & material shore zoning',
    icon: Layers,
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    subtitle: 'Structured clinical-research templates & local previews',
    icon: FileText,
  },
];
