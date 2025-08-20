import React, { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { useContacts } from './hooks/useContacts';
import { useToast } from './hooks/useToast';
import { SearchBar } from './components/SearchBar';
import { FilterPanel } from './components/FilterPanel';
import { SearchResultsHeader } from './components/SearchResultsHeader';
import { ContactCard } from './components/ContactCard';
import { ContactForm } from './components/ContactForm';
import { ContactDetailsModal } from './components/ContactDetailsModal';
import { BulkActions } from './components/BulkActions';
import { Toast } from './components/Toast';
import { Contact } from './types/contact';

function App() {
  const {
    contacts,
    allContacts,
    filters,
    setFilters,
    addContact,
    updateContact,
    deleteContact,
    totalContacts,
    activeContacts,
    deactivatedContacts,
  } = useContacts();

  const { toast, hideToast, showSuccess, showError } = useToast();

  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [detailsContact, setDetailsContact] = useState<Contact | null>(null);

  const handleAddContact = () => {
    setSelectedContact(null);
    setIsFormOpen(true);
  };

  const handleEditContact = (contact: Contact) => {
    setSelectedContact(contact);
    setIsFormOpen(true);
    setDetailsContact(null); // Close details modal if open
  };

  const handleDeleteContact = (contact: Contact) => {
    try {
      deleteContact(contact.id);
      // Clear selection if the deleted contact was selected
      setSelectedContactIds(prev => prev.filter(id => id !== contact.id));
      // Close details modal if the deleted contact was being viewed
      if (detailsContact?.id === contact.id) {
        setDetailsContact(null);
      }
      showSuccess(
        'Contact deleted successfully',
        `${contact.firstName} ${contact.lastName} has been permanently removed from your contacts.`
      );
    } catch (error) {
      showError(
        'Failed to delete contact',
        'There was an error deleting the contact. Please try again.'
      );
    }
  };

  const handleSaveContact = async (contactData: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'accountIds'>) => {
    try {
      if (selectedContact) {
        // Update existing contact
        updateContact(selectedContact.id, contactData);
        showSuccess(
          'Contact updated successfully',
          `${contactData.firstName} ${contactData.lastName}'s information has been saved with your latest changes.`
        );
      } else {
        // Add new contact
        const newContact = addContact(contactData);
        showSuccess(
          'Contact added successfully',
          `${contactData.firstName} ${contactData.lastName} has been added to your contact list and is ready to use.`
        );
      }
      
      // Close the form
      setIsFormOpen(false);
      setSelectedContact(null);
    } catch (error) {
      console.error('Error saving contact:', error);
      showError(
        selectedContact ? 'Failed to update contact' : 'Failed to add contact',
        selectedContact 
          ? 'There was an error updating the contact. Please check your information and try again.'
          : 'There was an error adding the contact. Please check your information and try again.'
      );
    }
  };

  const handleContactSelect = (contactId: string, selected: boolean) => {
    if (selected) {
      setSelectedContactIds(prev => [...prev, contactId]);
    } else {
      setSelectedContactIds(prev => prev.filter(id => id !== contactId));
    }
  };

  const handleSelectAll = () => {
    if (selectedContactIds.length === contacts.length) {
      setSelectedContactIds([]);
    } else {
      setSelectedContactIds(contacts.map(c => c.id));
    }
  };

  const handleViewDetails = (contact: Contact) => {
    setDetailsContact(contact);
  };

  const handleClearAllFilters = () => {
    setFilters({
      ...filters,
      search: '',
      contactTypes: [],
      programs: []
    });
  };

  const selectedContacts = contacts.filter(c => selectedContactIds.includes(c.id));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Search */}
          <SearchBar
            value={filters.search}
            onChange={(value) => setFilters({ ...filters, search: value })}
          />

          {/* Search Results Header - Shows active filters and results count */}
          <SearchResultsHeader
            filters={filters}
            onFiltersChange={setFilters}
            totalContacts={totalContacts}
            filteredCount={contacts.length}
            onClearAllFilters={handleClearAllFilters}
          />

          {/* Advanced Filters */}
          <FilterPanel
            filters={filters}
            onFiltersChange={setFilters}
            totalContacts={totalContacts}
            filteredCount={contacts.length}
          />

          {/* Contact List */}
          <div className="space-y-4">
            {contacts.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {totalContacts === 0 ? 'No contacts yet' : 'No contacts match your criteria'}
                </h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {totalContacts === 0 
                    ? 'Get started by adding your first healthcare contact.'
                    : 'Try adjusting your search terms or filter criteria to find the contacts you\'re looking for.'
                  }
                </p>
                {totalContacts === 0 && (
                  <button
                    onClick={handleAddContact}
                    className="inline-flex items-center space-x-2 px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Your First Contact</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Selection Controls - Fixed height container to prevent layout shift */}
                <div className="min-h-[60px] flex items-center">
                  {selectedContactIds.length > 0 ? (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex-1 mr-4">
                        <BulkActions
                          selectedContacts={selectedContacts}
                          onClearSelection={() => setSelectedContactIds([])}
                          onSelectAll={handleSelectAll}
                          allSelected={selectedContactIds.length === contacts.length && contacts.length > 0}
                          totalContacts={contacts.length}
                        />
                      </div>
                      
                      {/* Add New Contact Button - Positioned to remain visible */}
                      <button
                        onClick={handleAddContact}
                        className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-sm hover:shadow-md flex-shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add New Contact</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between w-full">
                      <label className="flex items-center space-x-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={handleSelectAll}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 transition-colors"
                        />
                        <span className="text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors">
                          Select all {contacts.length} contact{contacts.length !== 1 ? 's' : ''}
                        </span>
                      </label>
                      
                      <button
                        onClick={handleAddContact}
                        className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-sm hover:shadow-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add New Contact</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Contact Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {contacts.map(contact => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      onEdit={handleEditContact}
                      onDelete={handleDeleteContact}
                      isSelected={selectedContactIds.includes(contact.id)}
                      onSelect={(selected) => handleContactSelect(contact.id, selected)}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Contact Form Modal */}
      <ContactForm
        contact={selectedContact}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedContact(null);
        }}
        onSave={handleSaveContact}
      />

      {/* Contact Details Modal */}
      {detailsContact && (
        <ContactDetailsModal
          contact={detailsContact}
          isOpen={!!detailsContact}
          onClose={() => setDetailsContact(null)}
          onEdit={handleEditContact}
        />
      )}

      {/* Toast Notification */}
      <Toast
        type={toast.type}
        title={toast.title}
        message={toast.message}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </div>
  );
}

export default App;