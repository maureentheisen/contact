import { Contact } from '../types/contact';
import { DEFAULT_CONTACT_TYPES, DEFAULT_PROGRAMS } from '../types/contact';

const STORAGE_KEY = 'healthcare-contacts';

// Example contact with all fields populated
const createExampleContact = (): Contact => ({
  id: 'example-contact-1',
  firstName: 'Sarah',
  lastName: 'Johnson',
  pronunciation: 'SAIR-uh JOHN-son',
  salutation: 'Dr.',
  emails: [
    'sarah.johnson@stmaryhospital.org',
    's.johnson@healthcare.net',
    'sarah.j.quality@gmail.com'
  ],
  businessPhone: '(555) 123-4567',
  businessPhoneExt: '2845',
  directLine: '(555) 987-6543',
  directLineExt: '101',
  mobilePhone: '(555) 456-7890',
  faxNumber: '(555) 123-4568',
  role: 'Chief Quality Officer & Director of Surgical Excellence',
  organization: 'St. Mary\'s Regional Medical Center',
  departmentId: 'QUAL-2024-SMH',
  website: 'https://www.stmaryhospital.org/quality',
  programs: [
    DEFAULT_PROGRAMS.find(p => p.id === 'coe-hernia')!,
    DEFAULT_PROGRAMS.find(p => p.id === 'coe-robotic')!,
    DEFAULT_PROGRAMS.find(p => p.id === 'coe-bariatric')!,
    DEFAULT_PROGRAMS.find(p => p.id === 'coe-orthopedic')!
  ],
  contactTypes: [
    DEFAULT_CONTACT_TYPES.find(ct => ct.id === 'primary')!,
    DEFAULT_CONTACT_TYPES.find(ct => ct.id === 'quality-improvement')!,
    DEFAULT_CONTACT_TYPES.find(ct => ct.id === 'document-management')!
  ],
  status: 'active',
  address: {
    street: '1234 Medical Center Drive, Suite 500',
    city: 'Springfield',
    state: 'Illinois',
    zipCode: '62701-1234',
    country: 'United States'
  },
  notes: 'Dr. Johnson is the primary contact for all COE programs and oversees quality initiatives across multiple surgical departments. She prefers email communication for initial contact and has been instrumental in implementing our robotic surgery program. Available for calls Tuesday-Thursday 9 AM - 4 PM CST. Speaks fluent Spanish and French.',
  createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
  updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
  createdBy: 'current-user',
  accountIds: ['current-account']
});
export const saveContacts = (contacts: Contact[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (error) {
    console.error('Failed to save contacts:', error);
  }
};

export const loadContacts = (): Contact[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Return example contact if no stored data exists
      return [createExampleContact()];
    }
    
    const parsedContacts = JSON.parse(stored);
    
    // If stored data is empty array, add example contact
    if (Array.isArray(parsedContacts) && parsedContacts.length === 0) {
      return [createExampleContact()];
    }
    
    // Ensure all properties are properly initialized and sanitized
    return parsedContacts.map((contact: any) => ({
      ...contact,
      // Ensure all required string properties are strings
      firstName: typeof contact.firstName === 'string' ? contact.firstName : '',
      lastName: typeof contact.lastName === 'string' ? contact.lastName : '',
      role: typeof contact.role === 'string' ? contact.role : '',
      organization: typeof contact.organization === 'string' ? contact.organization : '',
      businessPhone: typeof contact.businessPhone === 'string' ? contact.businessPhone : '',
      personalPhone: typeof contact.personalPhone === 'string' ? contact.personalPhone : '',
      notes: typeof contact.notes === 'string' ? contact.notes : '',
      // Ensure array properties are properly initialized and sanitized
      contactTypes: Array.isArray(contact.contactTypes) ? contact.contactTypes : [],
      programs: Array.isArray(contact.programs) ? contact.programs : [],
      emails: Array.isArray(contact.emails) 
        ? contact.emails.filter((email: any) => typeof email === 'string' && email.trim() !== '')
        : []
    }));
  } catch (error) {
    console.error('Failed to load contacts:', error);
    return [];
  }
};