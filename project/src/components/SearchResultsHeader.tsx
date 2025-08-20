import React from 'react';
import { Search, Filter, X, RotateCcw } from 'lucide-react';
import { ContactFilters, DEFAULT_CONTACT_TYPES, DEFAULT_PROGRAMS } from '../types/contact';

interface SearchResultsHeaderProps {
  filters: ContactFilters;
  onFiltersChange: (filters: ContactFilters) => void;
  totalContacts: number;
  filteredCount: number;
  onClearAllFilters: () => void;
}

export const SearchResultsHeader: React.FC<SearchResultsHeaderProps> = ({
  filters,
  onFiltersChange,
  totalContacts,
  filteredCount,
  onClearAllFilters
}) => {
  const hasActiveSearch = filters.search.trim().length > 0;
  const hasActiveFilters = filters.contactTypes.length > 0 || filters.programs.length > 0;
  const hasAnyActiveFilters = hasActiveSearch || hasActiveFilters;

  const removeContactType = (typeId: string) => {
    const newTypes = filters.contactTypes.filter(id => id !== typeId);
    onFiltersChange({ ...filters, contactTypes: newTypes });
  };

  const removeProgram = (programId: string) => {
    const newPrograms = filters.programs.filter(id => id !== programId);
    onFiltersChange({ ...filters, programs: newPrograms });
  };

  const clearSearch = () => {
    onFiltersChange({ ...filters, search: '' });
  };

  // Get selected filter data for pills
  const selectedContactTypes = DEFAULT_CONTACT_TYPES.filter(ct => filters.contactTypes.includes(ct.id));
  const selectedPrograms = DEFAULT_PROGRAMS.filter(p => filters.programs.includes(p.id));

  if (!hasAnyActiveFilters && filteredCount === totalContacts) {
    return null; // Don't show anything when no filters are active and showing all results
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
      {/* Results Summary */}
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              {hasActiveSearch && <Search className="w-4 h-4 text-blue-600" />}
              {hasActiveFilters && !hasActiveSearch && <Filter className="w-4 h-4 text-blue-600" />}
              {hasActiveSearch && hasActiveFilters && <Filter className="w-4 h-4 text-blue-600" />}
              
              <div className="text-sm">
                {hasActiveSearch && hasActiveFilters ? (
                  <span className="text-gray-900">
                    <span className="font-medium">{filteredCount}</span> of <span className="font-medium">{totalContacts}</span> contacts match your search and filters
                  </span>
                ) : hasActiveSearch ? (
                  <span className="text-gray-900">
                    <span className="font-medium">{filteredCount}</span> of <span className="font-medium">{totalContacts}</span> contacts match 
                    <span className="font-medium text-blue-700"> "{filters.search}"</span>
                  </span>
                ) : (
                  <span className="text-gray-900">
                    <span className="font-medium">{filteredCount}</span> of <span className="font-medium">{totalContacts}</span> contacts match your filters
                  </span>
                )}
              </div>
            </div>

            {/* Quick result context */}
            {filteredCount === 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                No matches
              </span>
            )}
            {filteredCount > 0 && filteredCount < totalContacts && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Filtered
              </span>
            )}
          </div>

          {/* Clear all button */}
          {hasAnyActiveFilters && (
            <button
              onClick={onClearAllFilters}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 hover:text-gray-800 border border-gray-200 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          )}
        </div>
      </div>

      {/* Active Filters Pills */}
      {hasAnyActiveFilters && (
        <div className="px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {/* Search pill */}
            {hasActiveSearch && (
              <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200 shadow-sm">
                <Search className="w-3.5 h-3.5" />
                <span className="max-w-xs truncate">"{filters.search}"</span>
                <button
                  onClick={clearSearch}
                  className="ml-0.5 hover:bg-blue-200 rounded-full p-0.5 transition-colors focus:outline-none focus:ring-1 focus:ring-blue-400"
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Contact Type Pills */}
            {selectedContactTypes.map(contactType => (
              <div
                key={`type-${contactType.id}`}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-sm font-medium border shadow-sm hover:shadow-md transition-shadow"
                style={{ 
                  backgroundColor: `${contactType.color}15`,
                  borderColor: `${contactType.color}30`,
                  color: contactType.color
                }}
              >
                <div 
                  className="w-2 h-2 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: contactType.color }}
                />
                <span>{contactType.name}</span>
                <button
                  onClick={() => removeContactType(contactType.id)}
                  className="ml-0.5 hover:bg-black hover:bg-opacity-10 rounded-full p-0.5 transition-colors focus:outline-none focus:ring-1 focus:ring-current"
                  title={`Remove ${contactType.name} filter`}
                  aria-label={`Remove ${contactType.name} filter`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {/* Program Pills */}
            {selectedPrograms.map(program => (
              <div
                key={`program-${program.id}`}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <span>{program.code}</span>
                <button
                  onClick={() => removeProgram(program.id)}
                  className="ml-0.5 hover:bg-green-200 rounded-full p-0.5 transition-colors focus:outline-none focus:ring-1 focus:ring-green-400"
                  title={`Remove ${program.name} filter`}
                  aria-label={`Remove ${program.name} filter`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};