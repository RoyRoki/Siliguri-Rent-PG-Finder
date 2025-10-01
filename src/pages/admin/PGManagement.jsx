import React, { useState, useEffect } from 'react';
import { adminDualService, dualPGService, fallbackAdminService } from '../../services/dualCollectionService';
import { useAdminDualProperties } from '../../hooks/useAdminDualProperties';
import { useAuth } from '../../contexts/AuthContext';
import { PG_TYPES, formatPrice, getSharingText, getToiletSharingText } from '../../utils/pgValidation';
import { storage } from '../../config/firebase';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import CloudinaryUpload from '../../components/ui/CloudinaryUpload';
import CloudinaryMediaPreview from '../../components/ui/CloudinaryMediaPreview';
import PGForm from './components/PGForm';
import PGMealPlanForm from './components/PGMealPlanForm';
import PGDetailsModal from './components/PGDetailsModal';

const PGManagement = () => {
  const { currentUser, userData, isAdmin } = useAuth();
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showMealPlanForm, setShowMealPlanForm] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingPG, setEditingPG] = useState(null);
  const [selectedPG, setSelectedPG] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pgToDelete, setPgToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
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


  // Load PG properties
  const loadPGs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data;
      try {
        // Try dual collection method first
        data = await adminDualService.getAllPGWithOwners(filters);
        console.log('Loaded PGs using dual collection method');
      } catch (dualError) {
        console.warn('Dual collection method failed, trying fallback:', dualError.message);
        // Fallback to existing data structure
        data = await fallbackAdminService.getAllPGs(filters);
        console.log('Loaded PGs using fallback method');
      }
      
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
      
      // Debug: Log all PG IDs for debugging
      console.log('🔍 [DEBUG] All PG IDs in database:', uniquePGs.map(pg => pg.id));
      console.log('🔍 [DEBUG] All PG titles in database:', uniquePGs.map(pg => pg.title));
      
      setPgs(uniquePGs);
    } catch (err) {
      console.error('Error loading PGs:', err);
      setError(`Failed to load PG properties: ${err.message}`);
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

  // Handle delete PG - show confirmation modal
  const handleDeletePG = (pg) => {
    setPgToDelete(pg);
    setShowDeleteModal(true);
  };

  // Confirm delete PG
  const confirmDeletePG = async () => {
    if (!pgToDelete) return;

    try {
      setIsDeleting(true);
      console.log(`Attempting to delete PG: ${pgToDelete.id} - ${pgToDelete.title}`);
      
      // Debug authentication state
      console.log('🔍 [DEBUG] Authentication state:', {
        currentUser: currentUser ? {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName
        } : null,
        userData: userData ? {
          role: userData.role,
          name: userData.name
        } : null,
        isAdmin: isAdmin(),
        isAuthenticated: !!currentUser
      });
      
      // Check if the property actually exists in our current list
      const existingPG = pgs.find(pg => pg.id === pgToDelete.id);
      if (!existingPG) {
        console.warn(`PG ${pgToDelete.id} not found in current list, refreshing...`);
        await loadPGs();
        setShowDeleteModal(false);
        setPgToDelete(null);
        return;
      }
      
      // Try to delete directly - if it fails, just refresh the list
      try {
        try {
          await adminDualService.deletePGWithOwner(pgToDelete.id);
          console.log(`Successfully deleted PG using dual collection method: ${pgToDelete.id}`);
        } catch (dualError) {
          console.warn('Dual collection delete failed, using fallback:', dualError.message);
          await fallbackAdminService.deletePG(pgToDelete.id);
          console.log(`Successfully deleted PG using fallback method: ${pgToDelete.id}`);
        }
        await loadPGs();
        setShowDeleteModal(false);
        setPgToDelete(null);
      } catch (deleteError) {
        console.warn(`Delete failed for ${pgToDelete.id}:`, deleteError.message);
        
        // If it's a "not found" error, just refresh the list
        if (deleteError.message.includes('not found') || 
            deleteError.message.includes('No document to update')) {
          console.log('Property not found, refreshing list to remove from UI');
          await loadPGs();
          setShowDeleteModal(false);
          setPgToDelete(null);
        } else {
          // For other errors, show error message
          throw deleteError;
        }
      }
    } catch (err) {
      console.error('Error deleting PG:', err);
      setError(`Failed to delete PG property: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setPgToDelete(null);
    setIsDeleting(false);
  };

  // Handle toggle active status
  const handleToggleActive = async (pg) => {
    try {
      const updatedData = { ...pg, isActive: !pg.isActive };
      try {
        await adminDualService.updatePGWithOwner(pg.id, updatedData);
        console.log('Toggled PG status using dual collection method');
      } catch (dualError) {
        console.warn('Dual collection toggle failed, using fallback:', dualError.message);
        await fallbackAdminService.updatePG(pg.id, updatedData);
        console.log('Toggled PG status using fallback method');
      }
      await loadPGs();
    } catch (err) {
      console.error('Error toggling PG status:', err);
      setError('Failed to update PG status');
    }
  };

  // Handle form submission
  const handleFormSubmit = async (formData) => {
    try {
      // Use the media array directly - the service will handle new vs existing files
      const submitData = {
        ...formData
      };

      if (editingPG) {
        try {
          await adminDualService.updatePGWithOwner(editingPG.id, submitData, submitData.media || []);
          console.log('Updated PG using dual collection method');
        } catch (dualError) {
          console.warn('Dual collection update failed, using fallback:', dualError.message);
          await fallbackAdminService.updatePG(editingPG.id, submitData, submitData.media || []);
          console.log('Updated PG using fallback method');
        }
      } else {
        try {
          await adminDualService.addPGWithOwner(submitData, submitData.media || []);
          console.log('Created PG using dual collection method');
        } catch (dualError) {
          console.warn('Dual collection create failed, using fallback:', dualError.message);
          await fallbackAdminService.addPG(submitData, submitData.media || []);
          console.log('Created PG using fallback method');
        }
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
        try {
          await adminDualService.updatePGWithOwner(editingPG.id, { mealPlan: mealPlanData });
          console.log('Updated meal plan using dual collection method');
        } catch (dualError) {
          console.warn('Dual collection meal plan update failed, using fallback:', dualError.message);
          await fallbackAdminService.updatePG(editingPG.id, { mealPlan: mealPlanData });
          console.log('Updated meal plan using fallback method');
        }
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

      {/* PG List - Table Format */}
      {!loading && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Property
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price Range
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rooms
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Owner
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPGs.map((pg, index) => (
                  <tr key={`${pg.id}-${index}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12">
                          {pg.media && pg.media.length > 0 ? (
                            <img
                              className="h-12 w-12 rounded-lg object-cover"
                              src={pg.media[0].url || pg.media[0]}
                              alt={pg.title}
                            />
                          ) : (
                            <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                              <span className="text-gray-400 text-xs">No Image</span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 line-clamp-1 max-w-xs">
                            {pg.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {pg.location}
                        {pg.subLocation && (
                          <div className="text-xs text-gray-500">{pg.subLocation}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {pg.pgType ? pg.pgType.charAt(0).toUpperCase() + pg.pgType.slice(1) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatPrice(pg.minPrice)} - {formatPrice(pg.maxPrice)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {pg.roomOptions?.length || 0} options
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {pg.ownerName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge 
                        variant={pg.isActive ? 'success' : 'secondary'}
                      >
                        {pg.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleViewPG(pg)}
                          variant="outline"
                          size="sm"
                        >
                          View
                        </Button>
                        <Button
                          onClick={() => handleEditPG(pg)}
                          variant="outline"
                          size="sm"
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPGs.length === 0 && (
        <div className="card">
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No PG Properties</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filters.search || filters.pgType || filters.location 
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by adding your first PG property.'
              }
            </p>
            {!filters.search && !filters.pgType && !filters.location && (
              <div className="mt-6">
                <Button onClick={handleAddPG} variant="primary">
                  Add New PG
                </Button>
              </div>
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

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDeletePG}
        title="Delete PG Property"
        message={pgToDelete ? `Are you sure you want to permanently delete "${pgToDelete.title}"? This action cannot be undone.` : ''}
        confirmText="Delete Permanently"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default PGManagement;