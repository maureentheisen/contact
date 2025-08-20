export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  pronunciation?: string;
  salutation?: string;
  emails: string[];
  businessPhone: string;
  businessPhoneExt?: string;
  directLine?: string;
  directLineExt?: string;
  mobilePhone?: string;
  faxNumber?: string;
  role: string;
  
  // Organization
  organization: string;
  departmentId?: string;
  website?: string;
  
  // Healthcare accreditation specific
  programs: Program[];
  contactTypes: ContactType[];
  
  // Status and lifecycle
  status: ContactStatus;
  
  // Additional info
  address?: Address;
  notes?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  accountIds: string[];
}

export interface Program {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

export interface ContactType {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  isRequired: boolean;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export type ContactStatus = 'active' | 'deactivated';

export interface ContactFilters {
  search: string;
  contactTypes: string[];
  programs: string[];
  status: ContactStatus | 'all';
  showDeactivated: boolean;
}

// Default data - Reordered with Primary first
export const DEFAULT_CONTACT_TYPES: ContactType[] = [
  { id: 'primary', name: 'Primary', code: 'PRIM', color: '#059669', isRequired: true, description: 'Main point of contact for general communications and coordination.' },
  { id: 'billing', name: 'Billing', code: 'BILL', color: '#10B981', isRequired: true, description: 'Handles invoicing, payments, and financial communications for the organization.' },
  { id: 'c-suite', name: 'C-Suite', code: 'EXEC', color: '#DC2626', isRequired: false, description: 'Executive leadership including CEO, CFO, COO, and other senior executives.' },
  { id: 'marketing', name: 'Marketing', code: 'MARK', color: '#F59E0B', isRequired: false, description: 'Manages marketing communications, promotional materials, and public relations.' },
  { id: 'medical-device-rep', name: 'Medical Device Rep', code: 'MDR', color: '#8B5CF6', isRequired: false, description: 'Representative for medical devices, equipment, and related technical support.' },
  { id: 'document-management', name: 'Document Management', code: 'DOC', color: '#6366F1', isRequired: true, description: 'Responsible for document submission, management, and compliance documentation.' },
  { id: 'cqc', name: 'CQC', code: 'CQC', color: '#0891B2', isRequired: false, description: 'Care Quality Commission liaison for regulatory compliance and inspections.' },
  { id: 'quality-improvement', name: 'Quality Improvement', code: 'QI', color: '#7C3AED', isRequired: false, description: 'Focuses on quality assurance, performance improvement, and clinical excellence.' },
  { id: 'support-staff', name: 'Support Staff', code: 'SUPP', color: '#64748B', isRequired: false, description: 'Administrative and operational support personnel for various functions.' },
];

export const DEFAULT_PROGRAMS: Program[] = [
  { id: 'all-programs', name: 'All Programs', code: 'ALL', isActive: true, description: 'Contact is involved with all accreditation programs' },
  { id: 'coe-hernia', name: 'COE In Hernia Surgery', code: 'COEHS', isActive: true, description: 'Center of Excellence in Hernia Surgery' },
  { id: 'coe-robotic', name: 'COE In Robotic Surgery', code: 'COERS', isActive: true, description: 'Center of Excellence in Robotic Surgery' },
  { id: 'coe-bariatric', name: 'COE In Metabolic & Bariatric Surgery', code: 'COEMBS', isActive: true, description: 'Center of Excellence in Metabolic & Bariatric Surgery' },
  { id: 'coe-gynecology', name: 'COE In Minimally Invasive Gynecology', code: 'COEMIG', isActive: true, description: 'Center of Excellence in Minimally Invasive Gynecology' },
  { id: 'coe-orthopedic', name: 'COE In Orthopedic Surgery', code: 'COEOS', isActive: true, description: 'Center of Excellence in Orthopedic Surgery' },
  { id: 'coe-plastic', name: 'COE In Plastic Surgery', code: 'COEPS', isActive: true, description: 'Center of Excellence in Plastic Surgery' },
];

export const SALUTATION_OPTIONS = [
  'Mr.',
  'Ms.',
  'Mrs.',
  'Dr.',
  'Prof.',
  'Rev.',
];

export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
];

export const COUNTRIES = [
  'United States', 'Canada', 'United Kingdom', 'Australia', 'Germany', 'France', 'Japan', 'Other'
];