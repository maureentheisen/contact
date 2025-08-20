import React, { useState } from 'react';
import { Filter, ChevronDown, ChevronUp, Info, X, RotateCcw } from 'lucide-react';
import { ContactFilters, DEFAULT_CONTACT_TYPES, DEFAULT_PROGRAMS } from '../types/contact';

interface FilterPanelProps {
  filters: ContactFilters;
  onFiltersChange: (filters: ContactFilters) => void;
  totalContacts: number;
  filteredCount: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFiltersChange,
  totalContacts,
  filteredCount
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);

  const handleFilterChange = (key: keyof ContactFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const handleContactTypeChange = (typeId: string, checked: boolean) => {
    if (typeId === 'all') {
      if (checked) {
        // Select all contact types
        handleFilterChange('contactTypes', DEFAULT_CONTACT_TYPES.map(ct => ct.id));
      } else {
        // Deselect all contact types
        handleFilterChange('contactTypes', []);
      }
    } else {
      const currentTypes = filters.contactTypes;
      const newTypes = checked 
        ? [...currentTypes, typeId]
        : currentTypes.filter(id => id !== typeId);
      handleFilterChange('contactTypes', newTypes);
    }
  };

  const handleProgramChange = (programId: string, checked: boolean) => {
    if (programId === 'all-programs') {
      if (checked) {
        // Select all individual programs (excluding the meta "all-programs" option)
        const allIndividualPrograms = DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs').map(p => p.id);
        handleFilterChange('programs', allIndividualPrograms);
      } else {
        // Deselect all programs
        handleFilterChange('programs', []);
      }
    } else {
      const currentPrograms = filters.programs;
      const newPrograms = checked 
        ? [...currentPrograms, programId]
        : currentPrograms.filter(id => id !== programId);
      handleFilterChange('programs', newPrograms);
    }
  };

  const clearAllFilters = () => {
    onFiltersChange({
      ...filters,
      contactTypes: [],
      programs: []
    });
  };

  const allContactTypesSelected = filters.contactTypes.length === DEFAULT_CONTACT_TYPES.length;
  const individualPrograms = DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs');
  const allIndividualProgramsSelected = filters.programs.length === individualPrograms.length && individualPrograms.length > 0;
  const selectedContactTypesCount = filters.contactTypes.length;
  const selectedProgramsCount = filters.programs.length;
  
  // Calculate total active filters (excluding search)
  const totalActiveFilters = selectedContactTypesCount + selectedProgramsCount;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Filter Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="font-medium text-gray-900">Advanced Filters</h3>
          {totalActiveFilters > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {totalActiveFilters} active
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Clear All Button - Only show when filters are active */}
          {totalActiveFilters > 0 && (
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 hover:text-gray-800 border border-gray-200 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          )}
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span>{isExpanded ? 'Hide' : 'Show'} filters</span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="p-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact Types */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <span>Contact Types</span>
                {selectedContactTypesCount > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {selectedContactTypesCount}/{DEFAULT_CONTACT_TYPES.length}
                  </span>
                )}
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {/* All Types Option */}
                <label className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-gray-50 rounded transition-colors">
                  <input
                    type="checkbox"
                    checked={allContactTypesSelected}
                    onChange={(e) => handleContactTypeChange('all', e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">All Types</span>
                </label>
                
                {/* Individual Contact Types */}
                {DEFAULT_CONTACT_TYPES.map(contactType => (
                  <label key={contactType.id} className="flex items-center space-x-3 cursor-pointer group p-2 hover:bg-gray-50 rounded transition-colors relative">
                    <input
                      type="checkbox"
                      checked={filters.contactTypes.includes(contactType.id)}
                      onChange={(e) => handleContactTypeChange(contactType.id, e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex items-center space-x-2 flex-1">
                      <div 
                        className="w-3 h-3 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: contactType.color }}
                      />
                      <span className="text-sm text-gray-700">{contactType.name}</span>
                      <div className="relative">
                        <Info 
                          className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" 
                          onMouseEnter={() => setHoveredTooltip(contactType.id)}
                          onMouseLeave={() => setHoveredTooltip(null)}
                        />
                        
                        {/* Enhanced Tooltip with better positioning */}
                        {hoveredTooltip === contactType.id && (
                          <div className="fixed z-50 pointer-events-none">
                            <div 
                              className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg w-64"
                              style={{
                                // Position the tooltip to the right and slightly up from the info icon
                                left: '20px',
                                top: '-10px',
                                transform: 'translateY(-50%)'
                              }}
                            >
                              {contactType.description}
                              {/* Arrow pointing to the left */}
                              <div 
                                className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-full"
                                style={{
                                  width: 0,
                                  height: 0,
                                  borderTop: '6px solid transparent',
                                  borderBottom: '6px solid transparent',
                                  borderRight: '6px solid #111827'
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Programs */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
                <span>Programs</span>
                {selectedProgramsCount > 0 && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {selectedProgramsCount}/{DEFAULT_PROGRAMS.filter(p => p.isActive).length}
                  </span>
                )}
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {/* All Programs Option */}
                <label className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-gray-50 rounded transition-colors">
                  <input
                    type="checkbox"
                    checked={allIndividualProgramsSelected}
                    onChange={(e) => handleProgramChange('all-programs', e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">All Programs</span>
                </label>
                
                {/* Individual Programs */}
                {DEFAULT_PROGRAMS.filter(p => p.isActive && p.id !== 'all-programs').map(program => (
                  <label key={program.id} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-gray-50 rounded transition-colors">
                    <input
                      type="checkbox"
                      checked={filters.programs.includes(program.id)}
                      onChange={(e) => handleProgramChange(program.id, e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex items-center justify-between flex-1">
                      <span className="text-sm text-gray-700">{program.name}</span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{program.code}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Portal for tooltips to prevent clipping */}
      {hoveredTooltip && (
        <div 
          className="fixed inset-0 pointer-events-none z-40"
          style={{ zIndex: 9999 }}
        />
      )}
    </div>
  );
};