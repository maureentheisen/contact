import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Minus, AlertCircle } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect';
import { 
  Contact, 
  ContactType, 
  Program, 
  DEFAULT_CONTACT_TYPES,
  DEFAULT_PROGRAMS,
  SALUTATION_OPTIONS,
  US_STATES,
  COUNTRIES
} from '../types/contact';

interface ContactFormProps {
  contact?: Contact;
  isOpen: boolean;
  onClose: () => void;
  onSave: (contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'accountIds'>) => void;
}

interface ValidationErrors {
  [key: string]: string;
}

const NOTES_MAX_LENGTH = 300;

export const ContactForm: React.FC<ContactFormProps> = ({
  contact,
  isOpen,
  onClose,
  onSave
}) => {
  // Get default selections for new contacts
  const getDefaultContactTypes = (): ContactType[] => {
    const primaryType = DEFAULT_CONTACT_TYPES.find(ct => ct.id === 'primary');
    return primaryType ? [primaryType] : [];
  };

  const getDefaultPrograms = (): Program[] => {
    // Return all individual programs (excluding "All Programs" meta option) for new contacts
    return DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs');
  };

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    pronunciation: '',
    salutation: '',
    role: '',
    emails: [''],
    businessPhone: '',
    businessPhoneExt: '',
    directLine: '',
    directLineExt: '',
    mobilePhone: '',
    faxNumber: '',
    organization: '',
    departmentId: '',
    website: '',
    contactTypes: [] as ContactType[],
    programs: [] as Program[],
    status: 'active' as const,
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    },
    notes: ''
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Refs for error fields to enable scrolling
  const fieldRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  // Character count for notes
  const notesCharCount = formData.notes.length;
  const notesExceedsLimit = notesCharCount > NOTES_MAX_LENGTH;
  const charactersRemaining = NOTES_MAX_LENGTH - notesCharCount;

  // Check if form is valid for enabling/disabling submit button
  const isFormValid = () => {
    // Check required fields
    const hasFirstName = formData.firstName.trim().length > 0;
    const hasLastName = formData.lastName.trim().length > 0;
    const hasValidEmail = formData.emails.some(email => {
      const trimmedEmail = email.trim();
      return trimmedEmail.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    });
    const hasBusinessPhone = formData.businessPhone.trim().length > 0;
    const hasContactTypes = formData.contactTypes.length > 0;
    const hasPrograms = formData.programs.length > 0;
    const notesWithinLimit = !notesExceedsLimit;

    return hasFirstName && hasLastName && hasValidEmail && hasBusinessPhone && hasContactTypes && hasPrograms && notesWithinLimit;
  };

  // International phone number formatting - more flexible approach
  const formatPhoneNumber = (value: string, country: string): string => {
    // Remove all non-digit characters
    const digitsOnly = value.replace(/\D/g, '');
    
    // For US/Canada, apply traditional formatting
    if (country === 'United States' || country === 'Canada') {
      if (digitsOnly.length <= 3) {
        return digitsOnly;
      } else if (digitsOnly.length <= 6) {
        return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
      } else if (digitsOnly.length <= 10) {
        return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
      } else {
        return `+${digitsOnly.slice(0, 1)} (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7, 11)}`;
      }
    }
    
    // For other countries, use minimal formatting with spaces for readability
    if (digitsOnly.length > 10) {
      // Check for 2-digit country codes (like +33)
      if (digitsOnly.length >= 12) {
        // Likely 2-digit country code + 10 digit number
        return `+${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2, 5)} ${digitsOnly.slice(5, 8)} ${digitsOnly.slice(8, 10)} ${digitsOnly.slice(10)}`;
      } else {
        // Could be 2-digit country code + shorter number or 3-digit + number
        const countryCodeLength = digitsOnly.length > 11 ? 2 : 1;
        const remainingDigits = digitsOnly.slice(countryCodeLength);
        
        if (remainingDigits.length >= 9) {
          return `+${digitsOnly.slice(0, countryCodeLength)} ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3, 6)} ${remainingDigits.slice(6)}`;
        } else if (remainingDigits.length >= 6) {
          return `+${digitsOnly.slice(0, countryCodeLength)} ${remainingDigits.slice(0, 3)} ${remainingDigits.slice(3)}`;
        } else {
          return `+${digitsOnly.slice(0, countryCodeLength)} ${remainingDigits}`;
        }
      }
    } else if (digitsOnly.length > 6) {
      // Local number with area code
      return `${digitsOnly.slice(0, -6)} ${digitsOnly.slice(-6, -3)} ${digitsOnly.slice(-3)}`;
    } else {
      return digitsOnly;
    }
  };

  // Validate phone numbers with international considerations
  const validatePhoneNumber = (phone: string, fieldName: string, isRequired: boolean = false): string | null => {
    if (!phone.trim()) {
      return isRequired ? `${fieldName} is required` : null;
    }
    
    const digitsOnly = phone.replace(/\D/g, '');
    
    // Very basic validation - at least 7 digits for local numbers
    if (digitsOnly.length < 7) {
      return `${fieldName} must be at least 7 digits`;
    }
    
    // Maximum reasonable length for international numbers
    if (digitsOnly.length > 15) {
      return `${fieldName} appears to be too long`;
    }
    
    return null;
  };

  // Function to scroll to first error
  const scrollToFirstError = (errorKeys: string[]) => {
    if (errorKeys.length === 0) return;

    // Define the order of fields as they appear in the form
    const fieldOrder = [
      'firstName',
      'lastName',
      'emails',
      'businessPhone',
      'directLine',
      'mobilePhone',
      'faxNumber',
      'contactTypes',
      'programs',
      'notes'
    ];

    // Find the first error field in the order they appear
    const firstErrorField = fieldOrder.find(field => errorKeys.includes(field));
    
    if (firstErrorField && fieldRefs.current[firstErrorField]) {
      const element = fieldRefs.current[firstErrorField];
      
      // Scroll the element into view with some padding from the top
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      // Focus the first input/select element if it exists
      const focusableElement = element.querySelector('input, select, textarea') as HTMLElement;
      if (focusableElement) {
        setTimeout(() => {
          focusableElement.focus();
        }, 300); // Small delay to allow scroll to complete
      }
    }
  };

  useEffect(() => {
    if (contact) {
      setFormData({
        firstName: contact.firstName,
        lastName: contact.lastName,
        pronunciation: contact.pronunciation || '',
        salutation: contact.salutation || '',
        role: contact.role,
        emails: contact.emails.length > 0 ? contact.emails : [''],
        businessPhone: contact.businessPhone,
        businessPhoneExt: contact.businessPhoneExt || '',
        directLine: contact.directLine || '',
        directLineExt: contact.directLineExt || '',
        mobilePhone: contact.mobilePhone || '',
        faxNumber: contact.faxNumber || '',
        organization: contact.organization,
        departmentId: contact.departmentId || '',
        website: contact.website || '',
        contactTypes: contact.contactTypes,
        programs: contact.programs,
        status: contact.status,
        address: contact.address || {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'United States'
        },
        notes: contact.notes || ''
      });
    } else {
      // Reset form for new contact with default selections
      setFormData({
        firstName: '',
        lastName: '',
        pronunciation: '',
        salutation: '',
        role: '',
        emails: [''],
        businessPhone: '',
        businessPhoneExt: '',
        directLine: '',
        directLineExt: '',
        mobilePhone: '',
        faxNumber: '',
        organization: '',
        departmentId: '',
        website: '',
        contactTypes: getDefaultContactTypes(), // Default to Primary
        programs: getDefaultPrograms(), // Default to All Programs
        status: 'active',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'United States'
        },
        notes: ''
      });
    }
    setErrors({});
    setIsSubmitting(false);
  }, [contact, isOpen]);

  const validateForm = () => {
    const newErrors: ValidationErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    
    // Validate emails - at least one required
    const validEmails = formData.emails.filter(email => email.trim());
    if (validEmails.length === 0) {
      newErrors.emails = 'At least one email address is required';
    } else {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = validEmails.filter(email => !emailRegex.test(email));
      if (invalidEmails.length > 0) {
        newErrors.emails = 'Please enter valid email addresses';
      }
    }

    // Validate phone numbers with international considerations
    const businessPhoneError = validatePhoneNumber(formData.businessPhone, 'Business phone', true);
    if (businessPhoneError) newErrors.businessPhone = businessPhoneError;

    const directLineError = validatePhoneNumber(formData.directLine, 'Direct line');
    if (directLineError) newErrors.directLine = directLineError;

    const mobilePhoneError = validatePhoneNumber(formData.mobilePhone, 'Mobile phone');
    if (mobilePhoneError) newErrors.mobilePhone = mobilePhoneError;

    const faxError = validatePhoneNumber(formData.faxNumber, 'Fax number');
    if (faxError) newErrors.faxNumber = faxError;

    if (formData.contactTypes.length === 0) newErrors.contactTypes = 'At least one contact type is required';
    if (formData.programs.length === 0) newErrors.programs = 'At least one program is required';

    // Validate notes character limit
    if (notesExceedsLimit) {
      newErrors.notes = `Notes cannot exceed ${NOTES_MAX_LENGTH} characters`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (validateForm()) {
      try {
        // Filter out empty emails
        const validEmails = formData.emails.filter(email => email.trim());
        await onSave({
          ...formData,
          emails: validEmails
        });
        onClose();
      } catch (error) {
        console.error('Error saving contact:', error);
      }
    } else {
      // Scroll to first error if validation fails
      const errorKeys = Object.keys(errors);
      if (errorKeys.length > 0) {
        scrollToFirstError(errorKeys);
      }
    }
    
    setIsSubmitting(false);
  };

  const addEmailField = () => {
    if (formData.emails.length < 3) {
      setFormData(prev => ({
        ...prev,
        emails: [...prev.emails, '']
      }));
    }
  };

  const removeEmailField = (index: number) => {
    if (formData.emails.length > 1) {
      setFormData(prev => ({
        ...prev,
        emails: prev.emails.filter((_, i) => i !== index)
      }));
    }
  };

  const updateEmail = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      emails: prev.emails.map((email, i) => i === index ? value : email)
    }));
  };

  const handlePhoneChange = (fieldName: string, value: string) => {
    const formatted = formatPhoneNumber(value, formData.address.country);
    setFormData(prev => ({ ...prev, [fieldName]: formatted }));
  };

  const handleContactTypeChange = (contactType: ContactType, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        contactTypes: [...prev.contactTypes, contactType]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        contactTypes: prev.contactTypes.filter(ct => ct.id !== contactType.id)
      }));
    }
  };

  const handleProgramChange = (program: Program, checked: boolean) => {
    if (program.id === 'all-programs') {
      if (checked) {
        // Select all individual programs (excluding the "All Programs" meta option)
        const allIndividualPrograms = DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs');
        setFormData(prev => ({
          ...prev,
          programs: allIndividualPrograms
        }));
      } else {
        // Deselect all individual programs
        setFormData(prev => ({
          ...prev,
          programs: []
        }));
      }
    } else {
      if (checked) {
        // Add the specific program (no longer adding "All Programs" meta option)
        setFormData(prev => ({
          ...prev,
          programs: [...prev.programs, program]
        }));
      } else {
        // Remove the specific program
        setFormData(prev => ({
          ...prev,
          programs: prev.programs.filter(p => p.id !== program.id)
        }));
      }
    }
  };

  const handleNotesChange = (value: string) => {
    // Truncate if exceeding limit
    const truncatedValue = value.length > NOTES_MAX_LENGTH ? value.slice(0, NOTES_MAX_LENGTH) : value;
    setFormData(prev => ({ ...prev, notes: truncatedValue }));
  };

  // Get appropriate placeholder and label text based on country
  const getPhonePlaceholder = (country: string) => {
    switch (country) {
      case 'United States':
      case 'Canada':
        return '(555) 123-4567';
      case 'United Kingdom':
        return '+44 20 7123 4567';
      case 'Australia':
        return '+61 2 1234 5678';
      case 'Germany':
        return '+49 30 12345678';
      case 'France':
        return '+33 1 23 45 67 89';
      case 'Japan':
        return '+81 3 1234 5678';
      default:
        return '+1 234 567 8900';
    }
  };

  const getPostalCodeLabel = (country: string) => {
    switch (country) {
      case 'United States':
        return 'ZIP Code';
      case 'Canada':
        return 'Postal Code';
      case 'United Kingdom':
        return 'Postcode';
      default:
        return 'Postal Code';
    }
  };

  const getPostalCodePlaceholder = (country: string) => {
    switch (country) {
      case 'United States':
        return '12345 or 12345-6789';
      case 'Canada':
        return 'K1A 0A6';
      case 'United Kingdom':
        return 'SW1A 1AA';
      default:
        return 'Enter postal code';
    }
  };

  const getStateLabel = (country: string) => {
    switch (country) {
      case 'United States':
        return 'State';
      case 'Canada':
        return 'Province';
      case 'Australia':
        return 'State/Territory';
      default:
        return 'State/Province/Region';
    }
  };

  // Helper function to get field classes with subtle error styling
  const getFieldClasses = (fieldName: string) => {
    const baseClasses = 'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200';
    const hasError = errors[fieldName];
    
    if (hasError) {
      return `${baseClasses} border-red-300 focus:ring-red-500 focus:border-red-500`;
    }
    
    return `${baseClasses} border-gray-300 focus:ring-blue-500 focus:border-blue-500`;
  };

  // Prepare options for searchable selects
  const countryOptions = COUNTRIES.map(country => ({
    value: country,
    label: country
  }));

  const stateOptions = US_STATES.map(state => ({
    value: state,
    label: state
  }));

  // Calculate form completion status
  const formValid = isFormValid();
  const canSubmit = formValid && !isSubmitting;

  // Check if "All Programs" should be checked
  const individualPrograms = DEFAULT_PROGRAMS.filter(p => p.id !== 'all-programs' && p.isActive);
  const allIndividualProgramsSelected = formData.programs.length === individualPrograms.length && individualPrograms.length > 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {contact ? 'Edit Contact' : 'Add New Contact'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Fields marked with <span className="text-red-500">*</span> are required
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="p-6 space-y-8">
            {/* Name & Professional Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Name & Professional Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div ref={el => fieldRefs.current.firstName = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    className={getFieldClasses('firstName')}
                    disabled={isSubmitting}
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div ref={el => fieldRefs.current.lastName = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    className={getFieldClasses('lastName')}
                    disabled={isSubmitting}
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.lastName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pronunciation
                  </label>
                  <input
                    type="text"
                    value={formData.pronunciation}
                    onChange={(e) => setFormData(prev => ({ ...prev, pronunciation: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., SMITH-son"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Salutation
                  </label>
                  <select
                    value={formData.salutation}
                    onChange={(e) => setFormData(prev => ({ ...prev, salutation: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSubmitting}
                  >
                    <option value="">Select salutation</option>
                    {SALUTATION_OPTIONS.map(salutation => (
                      <option key={salutation} value={salutation}>{salutation}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Quality Director, CEO, Billing Manager"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Contact Methods */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Methods</h3>
              
              {/* Email Addresses */}
              <div className="mb-6" ref={el => fieldRefs.current.emails = el}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address(es) <span className="text-red-500">*</span>
                </label>
                <div className="space-y-3">
                  {formData.emails.map((email, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="flex-1">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => updateEmail(index, e.target.value)}
                          className={getFieldClasses('emails')}
                          placeholder={index === 0 ? "Primary email address" : "Additional email address"}
                          disabled={isSubmitting}
                        />
                      </div>
                      {formData.emails.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeEmailField(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          disabled={isSubmitting}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  {formData.emails.length < 3 && (
                    <button
                      type="button"
                      onClick={addEmailField}
                      className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                      disabled={isSubmitting}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add another email</span>
                    </button>
                  )}
                </div>
                {errors.emails && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                    {errors.emails}
                  </p>
                )}
              </div>

              {/* Phone Numbers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div ref={el => fieldRefs.current.businessPhone = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Business Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.businessPhone}
                    onChange={(e) => handlePhoneChange('businessPhone', e.target.value)}
                    className={getFieldClasses('businessPhone')}
                    placeholder={getPhonePlaceholder(formData.address.country)}
                    disabled={isSubmitting}
                  />
                  {errors.businessPhone && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.businessPhone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Extension
                  </label>
                  <input
                    type="text"
                    value={formData.businessPhoneExt}
                    onChange={(e) => setFormData(prev => ({ ...prev, businessPhoneExt: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="1234"
                    disabled={isSubmitting}
                  />
                </div>

                <div ref={el => fieldRefs.current.directLine = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Direct Line
                  </label>
                  <input
                    type="tel"
                    value={formData.directLine}
                    onChange={(e) => handlePhoneChange('directLine', e.target.value)}
                    className={getFieldClasses('directLine')}
                    placeholder={getPhonePlaceholder(formData.address.country)}
                    disabled={isSubmitting}
                  />
                  {errors.directLine && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.directLine}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Extension
                  </label>
                  <input
                    type="text"
                    value={formData.directLineExt}
                    onChange={(e) => setFormData(prev => ({ ...prev, directLineExt: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="1234"
                    disabled={isSubmitting}
                  />
                </div>

                <div ref={el => fieldRefs.current.mobilePhone = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.mobilePhone}
                    onChange={(e) => handlePhoneChange('mobilePhone', e.target.value)}
                    className={getFieldClasses('mobilePhone')}
                    placeholder={getPhonePlaceholder(formData.address.country)}
                    disabled={isSubmitting}
                  />
                  {errors.mobilePhone && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.mobilePhone}
                    </p>
                  )}
                </div>

                <div ref={el => fieldRefs.current.faxNumber = el}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fax Number
                  </label>
                  <input
                    type="tel"
                    value={formData.faxNumber}
                    onChange={(e) => handlePhoneChange('faxNumber', e.target.value)}
                    className={getFieldClasses('faxNumber')}
                    placeholder={getPhonePlaceholder(formData.address.country)}
                    disabled={isSubmitting}
                  />
                  {errors.faxNumber && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                      {errors.faxNumber}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Organization Details */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Organization Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department ID
                  </label>
                  <input
                    type="text"
                    value={formData.departmentId}
                    onChange={(e) => setFormData(prev => ({ ...prev, departmentId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <SearchableSelect
                    options={countryOptions}
                    value={formData.address.country}
                    onChange={(value) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, country: value, state: '' } // Reset state when country changes
                    }))}
                    placeholder="Select country"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="md:col-span-1"></div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={formData.address.street}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, street: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.address.city}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, city: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {getStateLabel(formData.address.country)}
                  </label>
                  {formData.address.country === 'United States' ? (
                    <SearchableSelect
                      options={stateOptions}
                      value={formData.address.state}
                      onChange={(value) => setFormData(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, state: value }
                      }))}
                      placeholder="Select state"
                      disabled={isSubmitting}
                    />
                  ) : (
                    <input
                      type="text"
                      value={formData.address.state}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        address: { ...prev.address, state: e.target.value }
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter state/province/region"
                      disabled={isSubmitting}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {getPostalCodeLabel(formData.address.country)}
                  </label>
                  <input
                    type="text"
                    value={formData.address.zipCode}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      address: { ...prev.address, zipCode: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder={getPostalCodePlaceholder(formData.address.country)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            {/* Contact Types */}
            <div ref={el => fieldRefs.current.contactTypes = el}>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Contact Types <span className="text-red-500">*</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {DEFAULT_CONTACT_TYPES.map(contactType => (
                  <label key={contactType.id} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.contactTypes.some(ct => ct.id === contactType.id)}
                      onChange={(e) => handleContactTypeChange(contactType, e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                      disabled={isSubmitting}
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: contactType.color }}
                        />
                        <span className="font-medium text-gray-900">{contactType.name}</span>
                      </div>
                      <p className="text-xs text-gray-600">{contactType.description}</p>
                    </div>
                  </label>
                ))}
              </div>
              {errors.contactTypes && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                  {errors.contactTypes}
                </p>
              )}
            </div>

            {/* Programs */}
            <div ref={el => fieldRefs.current.programs = el}>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Programs <span className="text-red-500">*</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* All Programs Option */}
                <label className="flex items-start space-x-3 p-3 border-2 border-blue-200 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={allIndividualProgramsSelected}
                    onChange={(e) => handleProgramChange(DEFAULT_PROGRAMS.find(p => p.id === 'all-programs')!, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                    disabled={isSubmitting}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-blue-900 mb-1">All Programs</div>
                    <p className="text-xs text-blue-700 mt-1">Select all accreditation programs at once</p>
                  </div>
                </label>

                {/* Individual Programs */}
                {DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs').map(program => (
                  <label key={program.id} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.programs.some(p => p.id === program.id)}
                      onChange={(e) => handleProgramChange(program, e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                      disabled={isSubmitting}
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 mb-1">{program.name}</div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 bg-gray-100 px-2 py-0.5 rounded">{program.code}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.programs && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                  {errors.programs}
                </p>
              )}
            </div>

            {/* Notes */}
            <div ref={el => fieldRefs.current.notes = el}>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Notes</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Notes
                </label>
                <div className="relative">
                  <textarea
                    value={formData.notes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    rows={4}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 resize-vertical ${
                      notesExceedsLimit
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                    placeholder="Add any additional notes about this contact..."
                    disabled={isSubmitting}
                  />
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  {charactersRemaining}/{NOTES_MAX_LENGTH} characters remaining
                </div>
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                    {errors.notes}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-6 py-2 text-sm font-medium border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 flex items-center space-x-2 ${
                canSubmit
                  ? 'text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 shadow-sm hover:shadow-md'
                  : 'text-gray-400 bg-gray-300 cursor-not-allowed'
              }`}
              disabled={!canSubmit}
              title={!formValid && !isSubmitting ? 'Please fill in all required fields to enable submission' : ''}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <span>{contact ? 'Update Contact' : 'Add Contact'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};