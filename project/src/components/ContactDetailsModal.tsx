import React from 'react';
import { X, Mail, Phone, Building, MapPin, Edit, Globe } from 'lucide-react';
import { Contact } from '../types/contact';

interface ContactDetailsModalProps {
  contact: Contact;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
}

export const ContactDetailsModal: React.FC<ContactDetailsModalProps> = ({
  contact,
  isOpen,
  onClose,
  onEdit
}) => {
  if (!isOpen) return null;

  const isDeactivated = contact.status === 'deactivated';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex-1">
            <h2 className={`text-xl font-semibold ${
              isDeactivated ? 'text-gray-500 line-through' : 'text-gray-900'
            }`}>
              {contact.firstName} {contact.lastName}
            </h2>
            {contact.pronunciation && (
              <p className="text-sm text-gray-600 mt-1">
                Pronunciation: {contact.pronunciation}
              </p>
            )}
            <p className="text-sm text-gray-600">{contact.role}</p>
            {isDeactivated && (
              <span className="inline-block mt-2 px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-full">
                Deactivated
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onEdit(contact)}
              className="px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg"
            >
              <Edit className="w-4 h-4 inline mr-1" />
              Edit
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-6 space-y-6">
          {/* Contact Types */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-2">Contact Types</h3>
            <div className="flex flex-wrap gap-2">
              {contact.contactTypes.map(contactType => (
                <span
                  key={contactType.id}
                  className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium border"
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
          </div>

          {/* Programs */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-2">Programs</h3>
            <div className="flex flex-wrap gap-2">
              {contact.programs.map(program => (
                <span
                  key={program.id}
                  className="inline-flex items-center px-3 py-1 rounded text-sm font-medium bg-gray-100 text-gray-700 border border-gray-200"
                >
                  {program.code} - {program.name}
                </span>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Contact Information</h3>
            <div className="space-y-3">
              {/* Email Addresses */}
              <div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                  <Mail className="w-4 h-4" />
                  <span className="font-medium">Email Addresses</span>
                </div>
                <div className="ml-6 space-y-1">
                  {contact.emails.map((email, index) => (
                    <div key={index}>
                      <a 
                        href={`mailto:${email}`}
                        className="text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        {email}
                      </a>
                      {index === 0 && contact.emails.length > 1 && (
                        <span className="ml-2 text-xs text-gray-500">(Primary)</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Phone Numbers */}
              <div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                  <Phone className="w-4 h-4" />
                  <span className="font-medium">Phone Numbers</span>
                </div>
                <div className="ml-6 space-y-1">
                  <div>
                    <a href={`tel:${contact.businessPhone}`} className="text-blue-600 hover:text-blue-700 hover:underline">
                      {contact.businessPhone}
                    </a>
                    {contact.businessPhoneExt && (
                      <span className="text-gray-600"> ext. {contact.businessPhoneExt}</span>
                    )}
                    <span className="ml-2 text-xs text-gray-500">(Business)</span>
                  </div>
                  
                  {contact.directLine && (
                    <div>
                      <a href={`tel:${contact.directLine}`} className="text-blue-600 hover:text-blue-700 hover:underline">
                        {contact.directLine}
                      </a>
                      {contact.directLineExt && (
                        <span className="text-gray-600"> ext. {contact.directLineExt}</span>
                      )}
                      <span className="ml-2 text-xs text-gray-500">(Direct)</span>
                    </div>
                  )}
                  
                  {contact.mobilePhone && (
                    <div>
                      <a href={`tel:${contact.mobilePhone}`} className="text-blue-600 hover:text-blue-700 hover:underline">
                        {contact.mobilePhone}
                      </a>
                      <span className="ml-2 text-xs text-gray-500">(Mobile)</span>
                    </div>
                  )}
                  
                  {contact.faxNumber && (
                    <div>
                      <span className="text-gray-700">{contact.faxNumber}</span>
                      <span className="ml-2 text-xs text-gray-500">(Fax)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Organization Details */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">Organization Details</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Building className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{contact.organization}</span>
              </div>
              
              {contact.departmentId && (
                <div className="flex items-center space-x-2 text-sm">
                  <span className="w-4 h-4 text-gray-400 text-center">#</span>
                  <span className="text-gray-600">Department ID: {contact.departmentId}</span>
                </div>
              )}
              
              {contact.website && (
                <div className="flex items-center space-x-2 text-sm">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <a 
                    href={contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    {contact.website}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Address */}
          {contact.address && (contact.address.street || contact.address.city) && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Address</h3>
              <div className="flex items-start space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                <div className="text-gray-700">
                  {contact.address.street && <div>{contact.address.street}</div>}
                  <div>
                    {contact.address.city}
                    {contact.address.city && contact.address.state && ', '}
                    {contact.address.state} {contact.address.zipCode}
                  </div>
                  {contact.address.country && contact.address.country !== 'United States' && (
                    <div>{contact.address.country}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {contact.notes && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Notes</h3>
              <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                {contact.notes}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="pt-4 border-t border-gray-200">
            <div className="text-xs text-gray-500 space-y-1">
              <div>Created: {new Date(contact.createdAt).toLocaleDateString()}</div>
              <div>Last updated: {new Date(contact.updatedAt).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};