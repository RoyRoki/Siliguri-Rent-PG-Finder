import { useState, useEffect } from 'react';
import { adminDualService } from '../services/dualCollectionService';
import { useApp } from '../contexts/AppContext';

// Admin hook for property management - can access both public and owner collections
export const useAdminDualProperties = (type = 'both', filters = {}) => {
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
        // For admin, we need to get both public and owner data
        // This is a simplified version - in practice, you'd need to implement
        // a method to get all properties with owner data
        const rentProperties = await adminDualService.getAllRentWithOwners(filters);
        results = [...results, ...rentProperties];
      }
      
      if (type === 'pg' || type === 'both') {
        const pgProperties = await adminDualService.getAllPGWithOwners(filters);
        results = [...results, ...pgProperties];
      }

      // Sort by creation date (newest first)
      results.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return bTime - aTime;
      });

      setProperties(results);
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

export const useAdminDualProperty = (id, type) => {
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
        result = await adminDualService.getRentWithOwner(id); // Full data with owner details
      } else if (type === 'pg') {
        result = await adminDualService.getPGWithOwner(id); // Full data with owner details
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
