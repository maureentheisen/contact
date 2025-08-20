import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MoreVertical,
  Edit,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { Contact } from '../types/contact';

interface ContactCardProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete?: (contact: Contact) => void;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  onViewDetails?: (contact: Contact) => void;
}

export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  onEdit,
  onDelete,
  isSelected = false,
  onSelect,
  onViewDetails
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const isDeactivated = contact.status === 'deactivated';
  const primaryEmail = contact.emails && contact.emails.length > 0 ? contact.emails[0] : '';
  const additionalEmails = contact.emails ? Math.max(0, contact.emails.length - 1) : 0;
  
  // Count additional phone numbers
  const phoneNumbers = [
    contact.businessPhone,
    contact.directLine,
    contact.mobilePhone
  ].filter(Boolean);
  const additionalPhones = Math.max(0, phoneNumbers.length - 1);

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger card click if clicking on checkbox area or menu
    if ((e.target as HTMLElement).closest('.checkbox-area, input, button')) {
      return;
    }
    if (onViewDetails) {
      onViewDetails(contact);
    }
  };

  const handleCheckboxAreaClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(!isSelected);
    }
  };

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
    setShowMenu(false);
  };

  const handleConfirmDelete = () => {
    if (onDelete) {
      onDelete(contact);
    }
    setShowDeleteConfirm(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div 
        className={`group relative bg-white rounded-lg border transition-all duration-200 cursor-pointer ${
          isDeactivated 
            ? 'border-gray-200 opacity-60' 
            : isSelected
            ? 'border-blue-300 shadow-md ring-2 ring-blue-100'
            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
        }`}
        onClick={handleCardClick}
      >
        {/* Enhanced Selection Area - Larger click target with visual feedback */}
        {onSelect && (
          <div 
            className="checkbox-area absolute top-0 left-0 w-12 h-12 flex items-center justify-center cursor-pointer z-10 hover:bg-blue-50 hover:bg-opacity-50 rounded-tl-lg transition-colors duration-200"
            onClick={handleCheckboxAreaClick}
            title={isSelected ? 'Deselect contact' : 'Select contact'}
          >
            <div className="relative">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {}} // Controlled by parent click handler
                className="w-5 h-5 rounded border-2 border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2 focus:ring-offset-1 transition-all duration-200 cursor-pointer"
                tabIndex={-1} // Remove from tab order since parent div handles interaction
              />
              {/* Visual enhancement for selected state */}
              {isSelected && (
                <div className="absolute -inset-1 bg-blue-100 rounded-md opacity-30 pointer-events-none"></div>
              )}
            </div>
          </div>
        )}

        {/* Deactivated banner */}
        {isDeactivated && (
          <div className="absolute top-0 left-0 right-0 bg-red-50 border-b border-red-100 px-4 py-2 rounded-t-lg">
            <span className="text-sm text-red-700 font-medium">Deactivated</span>
          </div>
        )}

        {/* View Details Indicator - Bottom right corner */}
        {onViewDetails && (
          <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <div className="flex items-center space-x-1 text-xs text-gray-500 bg-white bg-opacity-90 backdrop-blur-sm px-2 py-1 rounded-md shadow-sm border border-gray-200">
              <span className="font-medium">View details</span>
              <ChevronRight className="w-3 h-3" />
            </div>
          </div>
        )}

        {/* Main content - Adjusted padding to accommodate larger checkbox area */}
        <div className={`p-4 ${onSelect ? 'pl-14' : ''} ${isDeactivated ? 'pt-12' : ''}`}>
          {/* Header with name and menu */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className={`text-lg font-semibold truncate ${
                isDeactivated ? 'text-gray-500 line-through' : 'text-gray-900'
              }`}>
                {contact.firstName} {contact.lastName}
              </h3>
              <p className="text-sm text-gray-600 truncate">{contact.role}</p>
            </div>

            {/* Actions menu */}
            <div className="relative flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                title="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 top-10 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
                    <button
                      onClick={() => handleMenuAction(() => onEdit(contact))}
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    {onDelete && (
                      <button
                        onClick={handleDeleteClick}
                        className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Contact Types */}
          <div className="flex flex-wrap gap-1 mb-3">
            {contact.contactTypes && contact.contactTypes.map(contactType => (
              <span
                key={contactType.id}
                className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border"
                style={{ 
                  backgroundColor: `${contactType.color}20`,
                  borderColor: `${contactType.color}40`,
                  color: contactType.color
                }}
              >
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: contactType.color }}
                />
                <span>{contactType.name}</span>
              </span>
            ))}
          </div>

          {/* Programs */}
          <div className="flex flex-wrap gap-1 mb-4">
            {contact.programs && contact.programs.map(program => (
              <span
                key={program.id}
                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200"
              >
                {program.code}
              </span>
            ))}
          </div>

          {/* Contact Information */}
          <div className="space-y-2">
            {primaryEmail && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{primaryEmail}</span>
                {additionalEmails > 0 && (
                  <span className="text-xs text-gray-500">+{additionalEmails} more</span>
                )}
              </div>
            )}
            
            {contact.businessPhone && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>{contact.businessPhone}</span>
                {contact.businessPhoneExt && (
                  <span className="text-xs text-gray-500">ext. {contact.businessPhoneExt}</span>
                )}
                {additionalPhones > 0 && (
                  <span className="text-xs text-gray-500">+{additionalPhones} numbers</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Delete Contact</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone.</p>
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to delete <span className="font-medium">{contact.firstName} {contact.lastName}</span>? 
                  This will permanently remove all contact information and cannot be recovered.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={handleCancelDelete}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Delete Contact
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};