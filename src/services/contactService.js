import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp,
  where 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Contact message service for handling contact form submissions
export const contactService = {
  // Submit contact message
  submitMessage: async (messageData) => {
    try {
      const message = {
        ...messageData,
        status: 'new',
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        source: 'contact_form'
      };

      const docRef = await addDoc(collection(db, 'contact_messages'), message);
      return { id: docRef.id, ...message };
    } catch (error) {
      console.error('Submit contact message error:', error);
      throw error;
    }
  },

  // Get all contact messages
  getAllMessages: async (filters = {}) => {
    try {
      let q = collection(db, 'contact_messages');
      const queryConstraints = [orderBy('createdAt', 'desc')];

      if (filters.status) {
        queryConstraints.push(where('status', '==', filters.status));
      }
      if (filters.isRead !== undefined) {
        queryConstraints.push(where('isRead', '==', filters.isRead));
      }

      q = query(q, ...queryConstraints);
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Get contact messages error:', error);
      throw error;
    }
  },

  // Get unread message count
  getUnreadCount: async () => {
    try {
      const q = query(
        collection(db, 'contact_messages'),
        where('isRead', '==', false)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
    } catch (error) {
      console.error('Get unread count error:', error);
      throw error;
    }
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const messageRef = doc(db, 'contact_messages', messageId);
      await updateDoc(messageRef, {
        isRead: true,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Mark as read error:', error);
      throw error;
    }
  },

  // Update message status
  updateStatus: async (messageId, status) => {
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const messageRef = doc(db, 'contact_messages', messageId);
      await updateDoc(messageRef, {
        status,
        updatedAt: serverTimestamp()
      });
      return { success: true };
    } catch (error) {
      console.error('Update status error:', error);
      throw error;
    }
  }
};

// Message status constants
export const MESSAGE_STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};
