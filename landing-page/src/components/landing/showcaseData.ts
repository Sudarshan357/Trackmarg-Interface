import { publicUrl } from '../../utils/publicUrl';
import { ClipboardCheck, Gauge, Receipt, Smartphone, Truck, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ServiceShowcaseItem {
  id: string;
  code: string;
  shortLabel: string;
  titleLines: [string, string];
  highlights: [string, string, string];
  benefit: string;
  screenshot: string;
  screenshotLabel: string;
  isPhoneFrame?: boolean;
  icon: LucideIcon;
}

export const SERVICE_ITEMS: ServiceShowcaseItem[] = [
  {
    id: 'dashboard',
    code: '01',
    shortLabel: 'Dashboard',
    titleLines: ['ADMIN', 'DASHBOARD'],
    highlights: ['Live ₹ Profit', 'Recharts Revenue Curve', '80% Collection Donut'],
    benefit: 'Spot revenue curves, 80% collection health, and top customer balances in seconds.',
    screenshot: publicUrl('/screenshots/dashboard.png'),
    screenshotLabel: 'Admin Dashboard & Revenue Graphs',
    icon: Gauge,
  },
  {
    id: 'approvals',
    code: '02',
    shortLabel: 'Approvals',
    titleLines: ['PENDING TRIP', 'APPROVALS'],
    highlights: ['1-Tap Approval', 'Chakan → JNPT Queue', 'Advance Verification'],
    benefit: 'Verify every Chakan → JNPT and quarry dispatch before it enters customer billing.',
    screenshot: publicUrl('/screenshots/approvals.png'),
    screenshotLabel: 'Pending Trip Approvals Queue',
    icon: ClipboardCheck,
  },
  {
    id: 'fleet',
    code: '03',
    shortLabel: 'Machinery',
    titleLines: ['VEHICLES &', 'MACHINERY'],
    highlights: ['Trucks + CAT/JCB Hrs', 'RC & Insurance Alerts', 'Service Odometer Log'],
    benefit: 'Prevent surprise document fines and monitor trip income per truck or CAT/JCB machine.',
    screenshot: publicUrl('/screenshots/fleet.png'),
    screenshotLabel: 'Vehicles & Machinery Tracker',
    icon: Wrench,
  },
  {
    id: 'invoicing',
    code: '04',
    shortLabel: 'GST Bills',
    titleLines: ['BRANDED GST', 'INVOICING'],
    highlights: ['Company GSTIN Header', 'Auto Itemized Rows', 'UPI QR Instant Pay'],
    benefit: 'Send audit-ready GST tax invoices with instant UPI QR settlement in one click.',
    screenshot: publicUrl('/screenshots/invoice.png'),
    screenshotLabel: 'Branded GST Invoice Preview',
    icon: Receipt,
  },
  {
    id: 'driver-app',
    code: '05',
    shortLabel: 'Driver App',
    titleLines: ['DRIVER', 'MOBILE LOG'],
    highlights: ['Offline Sync', '30s Trip Entry', 'Material & Bhatta'],
    benefit: 'Eliminate lost paper trip slips with mobile-first logging and automatic offline sync.',
    screenshot: publicUrl('/screenshots/driver-mobile.png'),
    screenshotLabel: 'Driver Mobile Submit Trip',
    isPhoneFrame: true,
    icon: Smartphone,
  },
  {
    id: 'operations',
    code: '06',
    shortLabel: 'Operations',
    titleLines: ['FLEET SITE', 'OPERATIONS'],
    highlights: ['Live Telemetry Sync', 'Quarry + Highway View', 'Zero WhatsApp Chaos'],
    benefit: 'Unite quarry earthmoving and highway transport logs across all active job sites.',
    screenshot: publicUrl('/screenshots/operations.png'),
    screenshotLabel: 'TrackMarg Fleet Operations Visual',
    icon: Truck,
  },
];
