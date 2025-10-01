import { useState, useEffect } from 'react';
import { adminRentService, adminPGService } from '../services/adminPropertyService';
import { useApp } from '../contexts/AppContext';

// Admin hook for property management - shows all data including owner details
export const useAdminProperties = (type = 'both', filters = {}) => {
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
        const rentProperties = await adminRentService.getAll(filters); // Admin data with owner details
        results = [...results, ...rentProperties];
      }
      
      if (type === 'pg' || type === 'both') {
        const pgProperties = await adminPGService.getAll(filters); // Admin data with owner details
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

  useEffect(() => {
    fetchProperties();
  }, [type, JSON.stringify(filters)]);

  return {
    properties,
    loading,
    error,
    fetchProperties,
    refetch: fetchProperties
  };
};

export const useAdminProperty = (id, type) => {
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
        result = await adminRentService.getById(id); // Admin data with owner details
      } else if (type === 'pg') {
        result = await adminPGService.getById(id); // Admin data with owner details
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
