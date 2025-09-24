import React, { useState, useEffect } from 'react';
import { pgService } from '../../services/propertyService';
import { PG_TYPES, formatPrice, getSharingText, getToiletSharingText } from '../../utils/pgValidation';
import { storage } from '../../config/firebase';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import PGForm from './components/PGForm';
import PGMealPlanForm from './components/PGMealPlanForm';
import PGDetailsModal from './components/PGDetailsModal';

const PGManagement = () => {
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showMealPlanForm, setShowMealPlanForm] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingPG, setEditingPG] = useState(null);
  const [selectedPG, setSelectedPG] = useState(null);
  const [filters, setFilters] = useState({
    pgType: '',
    location: '',
    minPrice: '',
    maxPrice: '',
    search: ''
  });
  const [storageAvailable, setStorageAvailable] = useState(false);

  // Debug function to log PG data
  const logPGData = (pgs, label) => {
    console.log(`${label}:`, {
      count: pgs.length,
      ids: pgs.map(pg => pg.id),
      titles: pgs.map(pg => pg.title)
    });
  };

  // Function to clean up duplicates (for debugging)
  const cleanupDuplicates = async () => {
    try {
      console.log('🧹 Starting duplicate cleanup...');
      const data = await pgService.getAll({});
      
      // Find duplicates
      const seen = new Set();
      const duplicates = [];
      const unique = [];
      
      data.forEach(pg => {
        if (seen.has(pg.id)) {
          duplicates.push(pg);
        } else {
          seen.add(pg.id);
          unique.push(pg);
        }
      });
      
      console.log(`Found ${duplicates.length} duplicate entries`);
      console.log('Duplicates:', duplicates.map(pg => `${pg.id} - ${pg.title}`));
      
      // Note: In a real cleanup, you would delete the duplicates here
      // For now, just log them
      if (duplicates.length > 0) {
        console.warn('⚠️ Duplicate entries found. Consider cleaning up the database.');
      }
      
      return { unique, duplicates };
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  };

  // Load PG properties
  const loadPGs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await pgService.getAll(filters);
      
      // Ensure unique PGs and log for debugging
      const uniquePGs = data.reduce((unique, pg) => {
        if (!unique.find(item => item.id === pg.id)) {
          unique.push(pg);
        } else {
          console.warn(`Duplicate found during load: ${pg.id} - ${pg.title}`);
        }
        return unique;
      }, []);
      
      console.log(`Loaded ${uniquePGs.length} unique PGs (${data.length} total)`);
      if (data.length > uniquePGs.length) {
        console.warn(`Removed ${data.length - uniquePGs.length} duplicate entries`);
      }
      logPGData(uniquePGs, 'Loaded PGs');
      setPgs(uniquePGs);
    } catch (err) {
      console.error('Error loading PGs:', err);
      setError('Failed to load PG properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPGs();
  }, [filters]);

  // Separate effect for storage check to avoid unnecessary reloads
  useEffect(() => {
    setStorageAvailable(!!storage);
  }, []);

  // Handle add new PG
  const handleAddPG = () => {
    setEditingPG(null);
    setShowForm(true);
  };

  // Handle edit PG
  const handleEditPG = (pg) => {
    setEditingPG(pg);
    setShowForm(true);
  };

  // Handle view PG details
  const handleViewPG = (pg) => {
    setSelectedPG(pg);
    setShowDetailsModal(true);
  };

  // Handle delete PG
  const handleDeletePG = async (pg) => {
    if (window.confirm(`Are you sure you want to delete "${pg.title}"?`)) {
      try {
        console.log(`Attempting to delete PG: ${pg.id} - ${pg.title}`);
        
        // Try to delete directly - if it fails, just refresh the list
        try {
          await pgService.delete(pg.id);
          console.log(`Successfully deleted PG: ${pg.id}`);
          await loadPGs();
        } catch (deleteError) {
          console.warn(`Delete failed for ${pg.id}:`, deleteError.message);
          
          // If it's a "not found" error, just refresh the list
          if (deleteError.message.includes('not found') || 
              deleteError.message.includes('No document to update')) {
            console.log('Property not found, refreshing list to remove from UI');
            await loadPGs();
          } else {
            // For other errors, show error message
            throw deleteError;
          }
        }
      } catch (err) {
        console.error('Error deleting PG:', err);
        setError(`Failed to delete PG property: ${err.message}`);
      }
    }
  };

  // Handle toggle active status
  const handleToggleActive = async (pg) => {
    try {
      await pgService.toggleActive(pg.id);
      await loadPGs();
    } catch (err) {
      console.error('Error toggling PG status:', err);
      setError('Failed to update PG status');
    }
  };

  // Handle form submission
  const handleFormSubmit = async (formData) => {
    try {
      // Separate files from form data
      const files = formData.media?.filter(item => item.isNew && item.file) || [];
      const mediaData = formData.media?.filter(item => !item.isNew) || [];
      
      const submitData = {
        ...formData,
        media: mediaData
      };

      if (editingPG) {
        await pgService.update(editingPG.id, submitData, files);
      } else {
        await pgService.add(submitData, files);
      }
      
      setShowForm(false);
      setEditingPG(null);
      await loadPGs();
    } catch (err) {
      console.error('Error saving PG:', err);
      setError(`Failed to save PG property: ${err.message}`);
    }
  };

  // Handle meal plan form submission
  const handleMealPlanSubmit = async (mealPlanData) => {
    try {
      if (editingPG) {
        await pgService.update(editingPG.id, { mealPlan: mealPlanData });
        setShowMealPlanForm(false);
        await loadPGs();
      }
    } catch (err) {
      console.error('Error saving meal plan:', err);
      setError('Failed to save meal plan');
    }
  };

  // Filter PGs and ensure unique IDs
  const filteredPGs = pgs
    .filter(pg => {
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return pg.title?.toLowerCase().includes(searchTerm) ||
               pg.location?.toLowerCase().includes(searchTerm) ||
               pg.ownerName?.toLowerCase().includes(searchTerm);
      }
      return true;
    })
    .reduce((unique, pg) => {
      // Remove duplicates based on ID
      if (!unique.find(item => item.id === pg.id)) {
        unique.push(pg);
      } else {
        console.warn(`Duplicate PG found: ${pg.id} - ${pg.title}`);
      }
      return unique;
    }, []);

  // Log filtered PGs for debugging (only if there are changes)
  if (filteredPGs.length !== pgs.length) {
    logPGData(filteredPGs, 'Filtered PGs');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">PG Properties</h1>
          <p className="text-gray-600">Manage PG accommodation listings</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleAddPG} variant="primary">
            Add New PG
          </Button>
          <Button onClick={cleanupDuplicates} variant="outline" size="sm">
            🧹 Check Duplicates
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search PGs..."
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              PG Type
            </label>
            <select
              value={filters.pgType}
              onChange={(e) => setFilters({...filters, pgType: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value={PG_TYPES.BOYS}>Boys</option>
              <option value={PG_TYPES.GIRLS}>Girls</option>
              <option value={PG_TYPES.CO_LIVING}>Co-living</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => setFilters({...filters, location: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Price
            </label>
            <input
              type="number"
              placeholder="Min price..."
              value={filters.minPrice}
              onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Price
            </label>
            <input
              type="number"
              placeholder="Max price..."
              value={filters.maxPrice}
              onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Storage Status */}
      {!storageAvailable && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Firebase Storage Not Configured
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  File uploads will use placeholder images. To enable real file uploads, 
                  <a 
                    href="https://console.firebase.google.com/project/brokerinsiliguri/storage" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline hover:text-yellow-900"
                  >
                    set up Firebase Storage
                  </a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Message */}
      {pgs.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md">
          <div className="flex items-center justify-between">
            <span>
              Showing {filteredPGs.length} of {pgs.length} PG properties
            </span>
            {pgs.length !== filteredPGs.length && (
              <span className="text-sm">
                ({pgs.length - filteredPGs.length} filtered out)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      )}

      {/* PG List */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPGs.map((pg, index) => (
            <div key={`${pg.id}-${index}`} className="card hover:shadow-lg transition-shadow">
              {/* PG Image */}
              <div className="aspect-w-16 aspect-h-9 mb-4">
                {pg.media && pg.media.length > 0 ? (
                  <img
                    src={pg.media[0].url || pg.media[0]}
                    alt={pg.title}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center rounded-t-lg">
                    <span className="text-gray-500">No Image</span>
                  </div>
                )}
              </div>

              {/* PG Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {pg.title}
                  </h3>
                  <Badge 
                    variant={pg.isActive ? 'success' : 'secondary'}
                    className="ml-2"
                  >
                    {pg.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Location:</span>
                    <span className="ml-2">{pg.location}, {pg.subLocation}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Type:</span>
                    <span className="ml-2 capitalize">{pg.pgType}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Price Range:</span>
                    <span className="ml-2">
                      {formatPrice(pg.minPrice)} - {formatPrice(pg.maxPrice)}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Rooms:</span>
                    <span className="ml-2">{pg.roomOptions?.length || 0} options</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Owner:</span>
                    <span className="ml-2">{pg.ownerName}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleViewPG(pg)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    View
                  </Button>
                  <Button
                    onClick={() => handleEditPG(pg)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => handleToggleActive(pg)}
                    variant={pg.isActive ? 'warning' : 'success'}
                    size="sm"
                  >
                    {pg.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    onClick={() => handleDeletePG(pg)}
                    variant="danger"
                    size="sm"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPGs.length === 0 && (
        <div className="card">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No PG Properties Found
            </h3>
            <p className="text-gray-600 mb-4">
              {filters.search || filters.pgType || filters.location 
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by adding your first PG property.'
              }
            </p>
            {!filters.search && !filters.pgType && !filters.location && (
              <Button onClick={handleAddPG} variant="primary">
                Add New PG
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <Modal
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingPG(null);
          }}
          title={editingPG ? 'Edit PG Property' : 'Add New PG Property'}
          size="xl"
        >
          <PGForm
            pg={editingPG}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingPG(null);
            }}
          />
        </Modal>
      )}

      {showMealPlanForm && editingPG && (
        <Modal
          isOpen={showMealPlanForm}
          onClose={() => setShowMealPlanForm(false)}
          title="Edit Meal Plan"
          size="lg"
        >
          <PGMealPlanForm
            pg={editingPG}
            onSubmit={handleMealPlanSubmit}
            onCancel={() => setShowMealPlanForm(false)}
          />
        </Modal>
      )}

      {showDetailsModal && selectedPG && (
        <PGDetailsModal
          pg={selectedPG}
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          onEdit={() => {
            setShowDetailsModal(false);
            handleEditPG(selectedPG);
          }}
          onDelete={() => {
            setShowDetailsModal(false);
            handleDeletePG(selectedPG);
          }}
        />
      )}
    </div>
  );
};

export default PGManagement;