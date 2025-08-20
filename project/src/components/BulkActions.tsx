import React, { useState } from 'react';
import { Copy, X, CheckSquare, Plus } from 'lucide-react';
import { Contact } from '../types/contact';

interface BulkActionsProps {
  selectedContacts: Contact[];
  onClearSelection: () => void;
  onSelectAll: () => void;
  allSelected: boolean;
  totalContacts: number;
}

export const BulkActions: React.FC<BulkActionsProps> = ({
  selectedContacts,
  onClearSelection,
  onSelectAll,
  allSelected,
  totalContacts
}) => {
  const [showToast, setShowToast] = useState(false);

  const handleCopyEmails = () => {
    // Collect all emails from selected contacts
    const allEmails: string[] = [];
    selectedContacts.forEach(contact => {
      if (contact.emails && contact.emails.length > 0) {
        allEmails.push(...contact.emails);
      }
    });

    // Remove duplicates and join with semicolons
    const uniqueEmails = Array.from(new Set(allEmails));
    const emailString = uniqueEmails.join('; ');

    // Copy to clipboard
    navigator.clipboard.writeText(emailString).then(() => {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    });
  };

  const totalEmailCount = selectedContacts.reduce((total, contact) => 
    total + (contact.emails ? contact.emails.length : 0), 0
  );

  return (
    <>
      {/* Compact Selection Toolbar - Fixed height to prevent layout shift */}
      <div className="flex items-center justify-between w-full bg-gradient-to-r from-blue-600 to-blue-700 border border-blue-800 rounded-lg shadow-lg px-4 py-4 min-h-[60px]">
        <div className="flex items-center space-x-6">
          {/* Select All Control - Matching the unselected state text */}
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-3 cursor-pointer text-white group">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={onSelectAll}
                className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-blue-600 bg-white transition-all duration-200"
              />
              <span className="text-sm font-medium group-hover:text-blue-100 transition-colors">
                Select all {totalContacts} contact{totalContacts !== 1 ? 's' : ''}
              </span>
            </label>
          </div>

          {/* Selection Status - Compact design */}
          <div className="flex items-center space-x-3 text-white">
            <div className="flex items-center justify-center w-7 h-7 bg-blue-500 rounded-full shadow-inner">
              <CheckSquare className="w-3.5 h-3.5" />
            </div>
            <div className="text-sm font-medium">
              {selectedContacts.length} contact{selectedContacts.length !== 1 ? 's' : ''} selected
            </div>
          </div>
        </div>

        {/* Action Buttons - Compact spacing */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyEmails}
            disabled={totalEmailCount === 0}
            className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-blue-700 bg-white border border-white rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Emails</span>
          </button>

          <button
            onClick={onClearSelection}
            className="p-2 text-blue-100 hover:text-white hover:bg-blue-500 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
            title="Clear selection"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Enhanced Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-3 animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-center w-6 h-6 bg-green-500 rounded-full">
            <CheckSquare className="w-3 h-3" />
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-sm">Emails copied!</span>
            <span className="text-xs text-green-100">
              {totalEmailCount} email address{totalEmailCount !== 1 ? 'es' : ''} copied to clipboard
            </span>
          </div>
        </div>
      )}
    </>
  );
};