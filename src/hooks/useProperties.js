import { useState, useEffect } from 'react';
import { dualRentService, dualPGService } from '../services/dualCollectionService';
import { useApp } from '../contexts/AppContext';

export const useProperties = (type = 'both', filters = {}) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useApp();

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError(null);

      let results = [];
      
      if (type === 'rent' || type === 'both') {
        const rentProperties = await dualRentService.getAll(filters); // Public data only
        results = [...results, ...rentProperties];
      }
      
      if (type === 'pg' || type === 'both') {
        const pgProperties = await dualPGService.getAll(filters); // Public data only
        results = [...results, ...pgProperties];
      }

      // Sort by creation date (newest first)
      results.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return bTime - aTime;
      });

      // Debug: Check for duplicate IDs
      const ids = results.map(p => p.id);
      const uniqueIds = [...new Set(ids)];
      if (ids.length !== uniqueIds.length) {
        console.warn('Duplicate IDs in fetchProperties:', ids);
        console.warn('Unique IDs:', uniqueIds);
        // Remove duplicates by keeping only the first occurrence
        const seen = new Set();
        const uniqueResults = results.filter(item => {
          if (seen.has(item.id)) {
            return false;
          }
          seen.add(item.id);
          return true;
        });
        console.log('Removed duplicates, original length:', results.length, 'unique length:', uniqueResults.length);
        setProperties(uniqueResults);
      } else {
        setProperties(results);
      }
    } catch (err) {
      console.error('Fetch properties error:', err);
      setError(err.message);
      showError('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const searchProperties = async (searchTerm, searchFilters = {}) => {
    try {
      setLoading(true);
      setError(null);

      // Simple search implementation for dual collections
      const [rentResults, pgResults] = await Promise.all([
        dualRentService.getAll(searchFilters),
        dualPGService.getAll(searchFilters)
      ]);

      // Filter by search term
      const filterBySearchTerm = (properties) => {
        if (!searchTerm) return properties;
        
        return properties.filter(property => 
          property.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          property.amenities?.some(amenity => 
            amenity.toLowerCase().includes(searchTerm.toLowerCase())
          )
        );
      };

      const results = {
        rents: filterBySearchTerm(rentResults),
        pgs: filterBySearchTerm(pgResults),
        total: filterBySearchTerm([...rentResults, ...pgResults]).length
      };
      
      // Combine rent and PG results
      const combinedResults = [...results.rents, ...results.pgs];
      
      // Sort by relevance (you can implement custom sorting logic here)
      combinedResults.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return bTime - aTime;
      });

      // Debug: Check for duplicate IDs in search results
      const ids = combinedResults.map(p => p.id);
      const uniqueIds = [...new Set(ids)];
      if (ids.length !== uniqueIds.length) {
        console.warn('Duplicate IDs in searchProperties:', ids);
        console.warn('Unique IDs:', uniqueIds);
        // Remove duplicates by keeping only the first occurrence
        const seen = new Set();
        const uniqueResults = combinedResults.filter(item => {
          if (seen.has(item.id)) {
            return false;
          }
          seen.add(item.id);
          return true;
        });
        console.log('Removed duplicates in search, original length:', combinedResults.length, 'unique length:', uniqueResults.length);
        setProperties(uniqueResults);
      } else {
        setProperties(combinedResults);
      }
      return combinedResults;
    } catch (err) {
      console.error('Search properties error:', err);
      setError(err.message);
      showError('Failed to search properties');
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [type, JSON.stringify(filters)]);

  return {
    properties,
    loading,
    error,
    fetchProperties,
    searchProperties,
    refetch: fetchProperties
  };
};

export const useProperty = (id, type) => {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useApp();

  const fetchProperty = async () => {
    if (!id || !type) return;

    try {
      setLoading(true);
      setError(null);

      let result;
      if (type === 'rent') {
        result = await dualRentService.getById(id); // Public data only
      } else if (type === 'pg') {
        result = await dualPGService.getById(id); // Public data only
      }

      setProperty(result);
    } catch (err) {
      console.error('Fetch property error:', err);
      setError(err.message);
      showError('Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperty();
  }, [id, type]);

  return {
    property,
    loading,
    error,
    refetch: fetchProperty
  };
};

// Custom hook for property management (admin)
export const usePropertyManagement = () => {
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useApp();

  const addRentProperty = async (propertyData, files) => {
    try {
      setLoading(true);
      const result = await rentService.add(propertyData, files);
      showSuccess('Rent property added successfully');
      return result;
    } catch (err) {
      console.error('Add rent property error:', err);
      showError('Failed to add rent property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateRentProperty = async (id, propertyData, files = []) => {
    try {
      setLoading(true);
      const result = await rentService.update(id, propertyData, files);
      showSuccess('Rent property updated successfully');
      return result;
    } catch (err) {
      console.error('Update rent property error:', err);
      showError('Failed to update rent property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteRentProperty = async (id) => {
    try {
      setLoading(true);
      await rentService.delete(id);
      showSuccess('Rent property deleted successfully');
    } catch (err) {
      console.error('Delete rent property error:', err);
      showError('Failed to delete rent property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addPGProperty = async (propertyData, files) => {
    try {
      setLoading(true);
      const result = await pgService.add(propertyData, files);
      showSuccess('PG property added successfully');
      return result;
    } catch (err) {
      console.error('Add PG property error:', err);
      showError('Failed to add PG property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePGProperty = async (id, propertyData, files = []) => {
    try {
      setLoading(true);
      const result = await pgService.update(id, propertyData, files);
      showSuccess('PG property updated successfully');
      return result;
    } catch (err) {
      console.error('Update PG property error:', err);
      showError('Failed to update PG property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deletePGProperty = async (id) => {
    try {
      setLoading(true);
      await pgService.delete(id);
      showSuccess('PG property deleted successfully');
    } catch (err) {
      console.error('Delete PG property error:', err);
      showError('Failed to delete PG property');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    addRentProperty,
    updateRentProperty,
    deleteRentProperty,
    addPGProperty,
    updatePGProperty,
    deletePGProperty
  };
};