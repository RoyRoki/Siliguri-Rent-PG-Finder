import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Lead status
export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  INTERESTED: 'interested',
  CONVERTED: 'converted',
  CLOSED: 'closed'
};

// CRM Service for managing leads and users
export const crmService = {
  // Add new lead
  addLead: async (leadData) => {
    try {
      const lead = {
        ...leadData,
        status: LEAD_STATUS.NEW,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        interactions: []
      };

      const docRef = await addDoc(collection(db, 'leads'), lead);
      return { id: docRef.id, ...lead };
    } catch (error) {
      console.error('Add lead error:', error);
      throw error;
    }
  },

  // Get all leads
  getAllLeads: async (filters = {}) => {
    try {
      let q = collection(db, 'leads');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.status) {
        queryConstraints.push(where('status', '==', filters.status));
      }
      if (filters.location) {
        queryConstraints.push(where('preferredLocation', '==', filters.location));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get leads error:', error);
      throw error;
    }
  },

  // Get lead by ID
  getLeadById: async (id) => {
    try {
      const docRef = doc(db, 'leads', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('Lead not found');
      }
    } catch (error) {
      console.error('Get lead error:', error);
      throw error;
    }
  },

  // Update lead
  updateLead: async (id, updateData) => {
    try {
      const docRef = doc(db, 'leads', id);
      const updatePayload = {
        ...updateData,
        updatedAt: serverTimestamp()
      };

      await updateDoc(docRef, updatePayload);
      return { id, ...updatePayload };
    } catch (error) {
      console.error('Update lead error:', error);
      throw error;
    }
  },

  // Update lead status
  updateLeadStatus: async (id, status, notes = '') => {
    try {
      const lead = await crmService.getLeadById(id);
      const interactions = lead.interactions || [];

      const interaction = {
        id: Date.now().toString(),
        type: 'status_change',
        oldStatus: lead.status,
        newStatus: status,
        notes,
        timestamp: new Date().toISOString(),
        createdBy: 'admin' // In production, get from auth context
      };

      await crmService.updateLead(id, {
        status,
        interactions: [...interactions, interaction]
      });

      return { success: true };
    } catch (error) {
      console.error('Update lead status error:', error);
      throw error;
    }
  },

  // Add interaction to lead
  addInteraction: async (leadId, interaction) => {
    try {
      const lead = await crmService.getLeadById(leadId);
      const interactions = lead.interactions || [];

      const newInteraction = {
        id: Date.now().toString(),
        ...interaction,
        timestamp: new Date().toISOString(),
        createdBy: 'admin' // In production, get from auth context
      };

      await crmService.updateLead(leadId, {
        interactions: [...interactions, newInteraction]
      });

      return newInteraction;
    } catch (error) {
      console.error('Add interaction error:', error);
      throw error;
    }
  },

  // Delete lead
  deleteLead: async (id) => {
    try {
      await deleteDoc(doc(db, 'leads', id));
      return { success: true };
    } catch (error) {
      console.error('Delete lead error:', error);
      throw error;
    }
  },

  // Get leads analytics
  getAnalytics: async () => {
    try {
      const leads = await crmService.getAllLeads();
      const analytics = {
        total: leads.length,
        byStatus: {},
        byLocation: {},
        recent: leads.slice(0, 10)
      };

      // Count by status
      leads.forEach(lead => {
        analytics.byStatus[lead.status] = (analytics.byStatus[lead.status] || 0) + 1;
      });

      // Count by location
      leads.forEach(lead => {
        if (lead.preferredLocation) {
          analytics.byLocation[lead.preferredLocation] = 
            (analytics.byLocation[lead.preferredLocation] || 0) + 1;
        }
      });

      return analytics;
    } catch (error) {
      console.error('Get analytics error:', error);
      throw error;
    }
  }
};

// User registration service for interested users
export const userRegistrationService = {
  // Register user for updates
  registerForUpdates: async (userData) => {
    try {
      const registration = {
        ...userData,
        registeredAt: serverTimestamp(),
        isActive: true,
        notifications: {
          email: userData.email ? true : false,
          whatsapp: userData.whatsapp ? true : false
        }
      };

      const docRef = await addDoc(collection(db, 'user_registrations'), registration);
      
      // Also create a lead
      const leadData = {
        name: userData.name,
        preferredLocation: userData.preferredLocation,
        budgetRange: userData.budgetRange,
        propertyType: userData.propertyType,
        source: 'website_registration'
      };

      // Only add contact fields that exist
      if (userData.email) {
        leadData.email = userData.email;
      }
      if (userData.phone) {
        leadData.phone = userData.phone;
      }
      if (userData.whatsapp) {
        leadData.whatsapp = userData.whatsapp;
      }

      await crmService.addLead(leadData);

      return { id: docRef.id, ...registration };
    } catch (error) {
      console.error('Register for updates error:', error);
      throw error;
    }
  },

  // Get all registrations
  getAllRegistrations: async () => {
    try {
      const q = query(collection(db, 'user_registrations'), orderBy('registeredAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get registrations error:', error);
      throw error;
    }
  },

  // Unsubscribe user
  unsubscribeUser: async (id) => {
    try {
      const docRef = doc(db, 'user_registrations', id);
      await updateDoc(docRef, {
        isActive: false,
        unsubscribedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Unsubscribe user error:', error);
      throw error;
    }
  }
};

// Export utilities
export const exportService = {
  // Export data to JSON (for CSV conversion)
  exportToJSON: async (dataType) => {
    try {
      let data = [];
      
      switch (dataType) {
        case 'leads':
          data = await crmService.getAllLeads();
          break;
        case 'registrations':
          data = await userRegistrationService.getAllRegistrations();
          break;
        default:
          throw new Error('Invalid data type for export');
      }

      return data;
    } catch (error) {
      console.error('Export error:', error);
      throw error;
    }
  },

  // Convert JSON to CSV format
  jsonToCSV: (jsonData) => {
    if (!jsonData.length) return '';

    const headers = Object.keys(jsonData[0]);
    const csvContent = [
      headers.join(','),
      ...jsonData.map(row => 
        headers.map(header => {
          const value = row[header];
          // Handle nested objects and arrays
          if (typeof value === 'object' && value !== null) {
            return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
          }
          // Escape commas and quotes
          return `"${String(value || '').replace(/"/g, '""')}"`;
        }).join(',')
      )
    ].join('\n');

    return csvContent;
  }
};