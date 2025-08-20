import { useState, useEffect, useCallback, useMemo } from 'react';
import { Contact, ContactFilters, ContactType, Program, DEFAULT_CONTACT_TYPES, DEFAULT_PROGRAMS } from '../types/contact';
import { saveContacts, loadContacts } from '../utils/storage';

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filters, setFilters] = useState<ContactFilters>({
    search: '',
    contactTypes: [],
    programs: [],
    status: 'all',
    showDeactivated: false,
  });

  // Load contacts on mount
  useEffect(() => {
    const loadedContacts = loadContacts();
    setContacts(loadedContacts);
  }, []);

  // Save contacts when they change
  useEffect(() => {
    if (contacts.length > 0) {
      saveContacts(contacts);
    }
  }, [contacts]);

  const addContact = useCallback((contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'accountIds'>) => {
    const newContact: Contact = {
      ...contactData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'current-user',
      accountIds: ['current-account'],
    };
    setContacts(prev => [newContact, ...prev]);
    return newContact;
  }, []);

  const updateContact = useCallback((id: string, updates: Partial<Contact>) => {
    setContacts(prev => prev.map(contact => 
      contact.id === id 
        ? { ...contact, ...updates, updatedAt: new Date().toISOString() }
        : contact
    ));
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts(prev => prev.filter(contact => contact.id !== id));
  }, []);

  // Filtered contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      // Search filter - comprehensive search across all relevant fields
      const searchTerm = filters.search.toLowerCase().trim();
      const matchesSearch = !searchTerm || (() => {
        // Name fields
        const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase();
        if (fullName.includes(searchTerm)) return true;
        
        // Individual name parts
        if (contact.firstName.toLowerCase().includes(searchTerm)) return true;
        if (contact.lastName.toLowerCase().includes(searchTerm)) return true;
        
        // Title
        if (contact.role.toLowerCase().includes(searchTerm)) return true;
        
        // Organization
        if (contact.organization.toLowerCase().includes(searchTerm)) return true;
        
        // Email addresses
        if (Array.isArray(contact.emails)) {
          for (const email of contact.emails) {
            if (typeof email === 'string' && email.toLowerCase().includes(searchTerm)) {
              return true;
            }
          }
        }
        
        // Phone numbers - safely check each phone field
        const phoneFields = [
          contact.businessPhone,
          contact.directLine,
          contact.mobilePhone,
          contact.faxNumber
        ];
        
        for (const phone of phoneFields) {
          if (typeof phone === 'string' && phone.includes(searchTerm)) {
            return true;
          }
        }
        
        // Department ID
        if (contact.departmentId && typeof contact.departmentId === 'string' && 
            contact.departmentId.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        // Website
        if (contact.website && typeof contact.website === 'string' && 
            contact.website.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        // Contact types
        if (Array.isArray(contact.contactTypes)) {
          for (const contactType of contact.contactTypes) {
            if (contactType.name.toLowerCase().includes(searchTerm) ||
                contactType.code.toLowerCase().includes(searchTerm)) {
              return true;
            }
          }
        }
        
        // Programs
        if (Array.isArray(contact.programs)) {
          for (const program of contact.programs) {
            if (program.name.toLowerCase().includes(searchTerm) ||
                program.code.toLowerCase().includes(searchTerm)) {
              return true;
            }
          }
        }
        
        // Notes
        if (contact.notes && typeof contact.notes === 'string' && 
            contact.notes.toLowerCase().includes(searchTerm)) {
          return true;
        }
        
        // Address fields
        if (contact.address) {
          const addressFields = [
            contact.address.street,
            contact.address.city,
            contact.address.state,
            contact.address.zipCode,
            contact.address.country
          ];
          
          for (const field of addressFields) {
            if (typeof field === 'string' && field.toLowerCase().includes(searchTerm)) {
              return true;
            }
          }
        }
        
        return false;
      })();

      // Status filter
      const matchesStatus = filters.status === 'all' || contact.status === filters.status;

      // Show deactivated filter
      const matchesDeactivated = filters.showDeactivated || contact.status !== 'deactivated';

      // Contact types filter - ensure filters.contactTypes is always an array
      const contactTypesArray = Array.isArray(filters.contactTypes) ? filters.contactTypes : [];
      const matchesContactTypes = contactTypesArray.length === 0 || 
        (Array.isArray(contact.contactTypes) && 
         contact.contactTypes.some(ct => contactTypesArray.includes(ct.id)));

      // Programs filter - ensure filters.programs is always an array
      const programsArray = Array.isArray(filters.programs) ? filters.programs : [];
      
      let matchesPrograms = true;
      if (programsArray.length > 0) {
        if (Array.isArray(contact.programs)) {
          // Check if contact has ALL selected programs (AND logic)
          // This means if user selects multiple programs, contact must have all of them
          const individualPrograms = DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs');
          const allIndividualProgramIds = individualPrograms.map(p => p.id);
          
          // If all individual programs are selected in filter, check if contact has all programs
          if (programsArray.length === allIndividualProgramIds.length && 
              programsArray.every(id => allIndividualProgramIds.includes(id))) {
            // User selected "All Programs" - contact must have all individual programs
            matchesPrograms = allIndividualProgramIds.every(programId => 
              contact.programs.some(cp => cp.id === programId)
            );
          } else {
            // User selected specific programs - contact must have all selected programs
            matchesPrograms = programsArray.every(programId => 
              contact.programs.some(cp => cp.id === programId)
            );
          }
        } else {
          matchesPrograms = false;
        }
      }

      return matchesSearch && matchesStatus && matchesDeactivated && 
             matchesContactTypes && matchesPrograms;
    });
  }, [contacts, filters]);

  return {
    // Data
    contacts: filteredContacts,
    allContacts: contacts,
    
    // Filters
    filters,
    setFilters,
    
    // Actions
    addContact,
    updateContact,
    deleteContact,
    
    // Stats
    totalContacts: contacts.length,
    activeContacts: contacts.filter(c => c.status === 'active').length,
    deactivatedContacts: contacts.filter(c => c.status === 'deactivated').length,
  };
};