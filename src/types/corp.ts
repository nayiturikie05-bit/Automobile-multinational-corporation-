export type NavSection =
  | 'overview'
  | 'marketplace'
  | 'rentals'
  | 'services'
  | 'industries'
  | 'corporate';

export type CorporateRole =
  | 'Super Administrator'
  | 'CEO'
  | 'Director'
  | 'Country Manager'
  | 'Branch Manager'
  | 'Finance Officer'
  | 'Human Resources'
  | 'Sales Manager'
  | 'Mechanic'
  | 'Customer'
  | 'Supplier'
  | 'Investor';

export type CurrencyCode = 'USD' | 'RWF' | 'EUR' | 'KES' | 'GBP';

export type LanguageCode = 'en' | 'fr' | 'rw' | 'sw';

export type VehicleCategory =
  | 'Luxury'
  | 'Electric & Hybrid'
  | 'Commercial Trucks'
  | 'SUV & Sedan'
  | 'Motorcycles';

export interface Vehicle {
  id: string;
  name: string;
  make: string;
  modelYear: number;
  category: VehicleCategory;
  condition: 'New' | 'Certified Used';
  powertrain: 'Electric' | 'Hybrid' | 'Petrol' | 'Diesel';
  priceUsd: number;
  dailyRentUsd: number;
  rangeOrEngine: string;
  transmission: string;
  branchId: string;
  stockCount: number;
  image?: string;
  valuationLowUsd: number;
  valuationHighUsd: number;
  vinPrefix: string;
}

export interface SparePart {
  id: string;
  sku: string;
  name: string;
  category: 'Battery & EV' | 'Braking' | 'Tires' | 'Engine & Drivetrain' | 'Diagnostics';
  compatibility: string;
  priceUsd: number;
  stockQty: number;
  originHub: string;
}

export interface RegionalHub {
  id: string;
  name: string;
  region: string;
  country: string;
  city: string;
  roleTitle: 'Global HQ' | 'Regional HQ' | 'Country Subsidiary';
  currency: CurrencyCode;
  managerName: string;
  facilities: string[];
  activeFleet: number;
  staffCount: number;
  annualRevenueUsdM: number;
  taxRatePct: number;
  mapX: number; // percentage 0-100 on SVG map
  mapY: number; // percentage 0-100 on SVG map
}

export interface Shipment {
  id: string;
  trackingCode: string;
  cargo: string;
  units: number;
  origin: string;
  destination: string;
  mode: 'Sea Freight' | 'Air Cargo' | 'Road Convoy';
  customsStatus: 'Cleared' | 'In Review' | 'Pending Docs';
  transitStatus: 'In Transit' | 'At Port' | 'Delivered';
  eta: string;
  carrier: string;
}

export interface ManufacturingLine {
  id: string;
  plantName: string;
  location: string;
  focus: string;
  dailyCapacity: number;
  currentOutput: number;
  qaPassRatePct: number;
  status: 'Operating' | 'Maintenance' | 'Ramp-Up';
}

export interface Employee {
  id: string;
  fullName: string;
  title: string;
  department: 'Executive' | 'Sales' | 'Engineering' | 'Workshop' | 'Logistics' | 'Finance' | 'HR';
  branch: string;
  region: string;
  salaryMonthlyUsd: number;
  attendancePct: number;
  contractType: 'Full-Time' | 'Regional Lead' | 'Specialist';
  status: 'Active' | 'On Leave' | 'Training';
}

export interface BoardMember {
  id: string;
  name: string;
  position: string;
  focus: string;
  region: string;
  tenureYears: number;
}

export interface InvestorRound {
  id: string;
  title: string;
  division: string;
  targetUsdM: number;
  committedUsdM: number;
  projectedIrrPct: number;
  horizonYears: number;
  status: 'Open' | 'Active' | 'Oversubscribed';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: CorporateRole;
  action: string;
  scope: string;
}

export interface RentalBooking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  serviceType: 'Short-Term Rental' | 'Corporate Leasing' | 'Airport Transfer' | 'Luxury Chauffeur';
  branch: string;
  pickupDate: string;
  days: number;
  customerName: string;
  customerEmail: string;
  totalUsd: number;
  status: 'Confirmed' | 'Active' | 'Cancelled';
  createdAt: string;
}

export interface ServiceAppointment {
  id: string;
  serviceType: 'Routine Maintenance' | 'Vehicle Diagnostics' | 'Inspection & Certification' | 'Tire & Battery' | 'Roadside Assistance';
  vehicleModel: string;
  plateOrVin: string;
  workshopBranch: string;
  preferredDate: string;
  customerName: string;
  notes: string;
  estimatedUsd: number;
  status: 'Scheduled' | 'In Bay' | 'Completed';
  createdAt: string;
}

export interface CartItem {
  id: string;
  kind: 'vehicle' | 'part';
  name: string;
  unitPriceUsd: number;
  quantity: number;
  meta: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  deliveryHub: string;
  paymentMethod: 'Bank Transfer' | 'Corporate Credit' | 'Mobile Money (RWF)' | 'Installment Finance';
  items: CartItem[];
  totalUsd: number;
  status: 'Reserved' | 'Processing Customs';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
