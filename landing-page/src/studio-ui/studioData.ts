export interface StudioMachine {
  id: string;
  code: string;
  name: string;
  type: 'Excavator' | 'Backhoe' | 'Tipper' | 'Van';
  operator: string;
  site: string;
  status: 'Active Dig' | 'In Transit' | 'Pending' | 'Completed';
  fuelPct: number;
  fuelLabel: string;
  hydraulicBar: number;
  hours: string;
  rate: number;
  qty: number;
  unitLabel: string;
  engineHoursTotal: number;
  healthPct: number;
  insuranceStatus: string;
  rcStatus: string;
  stepIndex: number; // 0..4
  image: string;
}

export interface StudioShiftRow {
  id: string;
  machineCode: string;
  machineName: string;
  operator: string;
  site: string;
  client: string;
  qty: number;
  unit: string;
  rate: number;
  status: 'pending' | 'approved' | 'billed';
  date: string;
}

export const INITIAL_MACHINES: StudioMachine[] = [
  {
    id: 'ex-04',
    code: '#EX-04',
    name: 'CAT 320D',
    type: 'Excavator',
    operator: 'Ramesh Patil',
    site: 'Chakan Quarry Sector B',
    status: 'Active Dig',
    fuelPct: 78,
    fuelLabel: '142/180L',
    hydraulicBar: 320,
    hours: '8.5 hrs',
    rate: 2400,
    qty: 8.5,
    unitLabel: 'hrs',
    engineHoursTotal: 3450,
    healthPct: 86,
    insuranceStatus: 'Valid (18d left)',
    rcStatus: 'Valid',
    stepIndex: 2,
    image: '/images/landing/excavator-truck-studio.jpg',
  },
  {
    id: 'jc-02',
    code: '#JC-02',
    name: 'JCB 215LC',
    type: 'Backhoe',
    operator: 'Suresh Kale',
    site: 'Sahyadri Infra · Plot 12',
    status: 'Pending',
    fuelPct: 62,
    fuelLabel: '94/150L',
    hydraulicBar: 295,
    hours: '6.0 hrs',
    rate: 2300,
    qty: 6.0,
    unitLabel: 'hrs',
    engineHoursTotal: 2180,
    healthPct: 91,
    insuranceStatus: 'Valid',
    rcStatus: 'Valid',
    stepIndex: 1,
    image: '/images/landing/excavator-site.jpg',
  },
  {
    id: 'tp-12',
    code: 'MH 12 AB 1234',
    name: 'Tata Prima Tipper',
    type: 'Tipper',
    operator: 'Mahesh Pawar',
    site: 'Pune Ring Road Pkg 3',
    status: 'In Transit',
    fuelPct: 84,
    fuelLabel: '210/250L',
    hydraulicBar: 260,
    hours: '2 Trips',
    rate: 12500,
    qty: 2,
    unitLabel: 'Trips',
    engineHoursTotal: 4120,
    healthPct: 78,
    insuranceStatus: 'Valid',
    rcStatus: 'Valid',
    stepIndex: 3,
    image: '/images/landing/excavator-truck-studio.jpg',
  },
  {
    id: 'ex-11',
    code: '#EX-11',
    name: 'Hyundai R210',
    type: 'Excavator',
    operator: 'Ajay More',
    site: 'Shinde Stone Crushers',
    status: 'Completed',
    fuelPct: 54,
    fuelLabel: '98/180L',
    hydraulicBar: 310,
    hours: '10.0 hrs',
    rate: 2500,
    qty: 10,
    unitLabel: 'hrs',
    engineHoursTotal: 2940,
    healthPct: 89,
    insuranceStatus: 'Valid',
    rcStatus: 'Valid',
    stepIndex: 4,
    image: '/images/landing/excavator-site.jpg',
  },
];

export const INITIAL_SHIFTS: StudioShiftRow[] = [
  {
    id: 's-1',
    machineCode: '#EX-04',
    machineName: 'CAT 320D',
    operator: 'Ramesh Patil',
    site: 'Chakan Quarry Sector B',
    client: 'Sahyadri Infra Pvt Ltd',
    qty: 8.5,
    unit: 'hrs',
    rate: 2400,
    status: 'pending',
    date: '25 Dec 2026',
  },
  {
    id: 's-2',
    machineCode: '#JC-02',
    machineName: 'JCB 215LC',
    operator: 'Suresh Kale',
    site: 'Sahyadri Infra · Plot 12',
    client: 'Sahyadri Infra Pvt Ltd',
    qty: 6.0,
    unit: 'hrs',
    rate: 2300,
    status: 'pending',
    date: '25 Dec 2026',
  },
  {
    id: 's-3',
    machineCode: 'MH 12 AB 1234',
    machineName: 'Tata Prima Tipper',
    operator: 'Mahesh Pawar',
    site: 'Pune Ring Road Pkg 3',
    client: 'Ring Road Consortium',
    qty: 2,
    unit: 'Trips',
    rate: 12500,
    status: 'pending',
    date: '24 Dec 2026',
  },
  {
    id: 's-4',
    machineCode: '#EX-11',
    machineName: 'Hyundai R210',
    operator: 'Ajay More',
    site: 'Shinde Stone Crushers',
    client: 'Shinde Stone Crushers',
    qty: 10,
    unit: 'hrs',
    rate: 2500,
    status: 'approved',
    date: '23 Dec 2026',
  },
  {
    id: 's-5',
    machineCode: '#EX-04',
    machineName: 'CAT 320D',
    operator: 'Ramesh Patil',
    site: 'Chakan Quarry Sector B',
    client: 'Sahyadri Infra Pvt Ltd',
    qty: 12,
    unit: 'hrs',
    rate: 2400,
    status: 'billed',
    date: '20 Dec 2026',
  },
];

export const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
