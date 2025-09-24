import { 
  collection, 
  getDocs, 
  query,
  orderBy,
  where,
  limit
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { rentService, pgService } from './propertyService';
import { crmService, userRegistrationService } from './crmService';

// Data export service for DataSheet module
export const dataSheetService = {
  // Get all rent properties for export
  getRentData: async (filters = {}) => {
    try {
      const properties = await rentService.getAll(filters);
      
      return properties.map(property => ({
        'Property ID': property.id,
        'Type': 'Rent',
        'Location': property.location || '',
        'Sub Location': property.subLocation || '',
        'Room Size (sq ft)': property.roomSize || '',
        'Rent Price': property.rent || 0,
        'Security Deposit': property.securityDeposit || 0,
        'With Bathroom': property.withBathroom ? 'Yes' : 'No',
        'With Balcony': property.withBalcony ? 'Yes' : 'No',
        'Furnished': property.furnished ? 'Yes' : 'No',
        'Floor Number': property.floorNumber || '',
        'Near Road': property.nearRoad ? 'Yes' : 'No',
        'Owner Name': property.ownerName || '',
        'Owner Mobile': property.ownerMobile || '',
        'Owner Email': property.ownerEmail || '',
        'Google Maps Link': property.googleMapsLink || '',
        'Description': property.description || '',
        'Amenities': Array.isArray(property.amenities) ? property.amenities.join(', ') : '',
        'Created At': property.createdAt ? new Date(property.createdAt.seconds * 1000).toLocaleDateString() : '',
        'Updated At': property.updatedAt ? new Date(property.updatedAt.seconds * 1000).toLocaleDateString() : '',
        'Is Active': property.isActive ? 'Yes' : 'No',
        'Media Count': property.media ? property.media.length : 0
      }));
    } catch (error) {
      console.error('Get rent data error:', error);
      throw error;
    }
  },

  // Get all PG properties for export
  getPGData: async (filters = {}) => {
    try {
      const properties = await pgService.getAll(filters);
      
      return properties.map(property => ({
        'Property ID': property.id,
        'Type': 'PG',
        'PG Type': property.pgType || '',
        'Location': property.location || '',
        'Sub Location': property.subLocation || '',
        'Min Price': property.minPrice || 0,
        'Max Price': property.maxPrice || 0,
        'Owner Name': property.ownerName || '',
        'Owner Mobile': property.ownerMobile || '',
        'Owner Email': property.ownerEmail || '',
        'Google Maps Link': property.googleMapsLink || '',
        'Description': property.description || '',
        'Amenities': Array.isArray(property.amenities) ? property.amenities.join(', ') : '',
        'Room Options Count': property.roomOptions ? property.roomOptions.length : 0,
        'Meal Plan Available': property.mealPlan ? 'Yes' : 'No',
        'Created At': property.createdAt ? new Date(property.createdAt.seconds * 1000).toLocaleDateString() : '',
        'Updated At': property.updatedAt ? new Date(property.updatedAt.seconds * 1000).toLocaleDateString() : '',
        'Is Active': property.isActive ? 'Yes' : 'No',
        'Media Count': property.media ? property.media.length : 0
      }));
    } catch (error) {
      console.error('Get PG data error:', error);
      throw error;
    }
  },

  // Get combined rent and PG data
  getCombinedPropertyData: async (filters = {}) => {
    try {
      const [rentData, pgData] = await Promise.all([
        dataSheetService.getRentData(filters),
        dataSheetService.getPGData(filters)
      ]);
      
      return [...rentData, ...pgData];
    } catch (error) {
      console.error('Get combined property data error:', error);
      throw error;
    }
  },

  // Get paid users data (CRM)
  getPaidUsersData: async (filters = {}) => {
    try {
      const leads = await crmService.getAllLeads(filters);
      const registrations = await userRegistrationService.getAllRegistrations();
      
      // Combine leads and registrations for comprehensive user data
      const combinedUsers = [
        ...leads.map(lead => ({
          'User ID': lead.id,
          'Name': lead.name || '',
          'Phone': lead.phone || '',
          'Email': lead.email || '',
          'WhatsApp': lead.whatsapp || '',
          'Location': lead.preferredLocation || '',
          'Budget Range': lead.budgetRange || '',
          'Property Type': lead.propertyType || '',
          'Status': lead.status || '',
          'Source': lead.source || '',
          'Created At': lead.createdAt ? new Date(lead.createdAt.seconds * 1000).toLocaleDateString() : '',
          'Updated At': lead.updatedAt ? new Date(lead.updatedAt.seconds * 1000).toLocaleDateString() : '',
          'Interactions Count': lead.interactions ? lead.interactions.length : 0,
          'Type': 'Lead'
        })),
        ...registrations.map(reg => ({
          'User ID': reg.id,
          'Name': reg.name || '',
          'Phone': reg.phone || '',
          'Email': reg.email || '',
          'WhatsApp': reg.whatsapp || '',
          'Location': reg.preferredLocation || '',
          'Budget Range': reg.budgetRange || '',
          'Property Type': reg.propertyType || '',
          'Status': reg.isActive ? 'Active' : 'Inactive',
          'Source': 'Website Registration',
          'Created At': reg.registeredAt ? new Date(reg.registeredAt.seconds * 1000).toLocaleDateString() : '',
          'Updated At': reg.updatedAt ? new Date(reg.updatedAt.seconds * 1000).toLocaleDateString() : '',
          'Interactions Count': 0,
          'Type': 'Registration'
        }))
      ];
      
      return combinedUsers;
    } catch (error) {
      console.error('Get paid users data error:', error);
      throw error;
    }
  },

  // Get detailed PG room options data
  getPGRoomOptionsData: async (filters = {}) => {
    try {
      const properties = await pgService.getAll(filters);
      const roomOptionsData = [];
      
      properties.forEach(property => {
        if (property.roomOptions && property.roomOptions.length > 0) {
          property.roomOptions.forEach((room, index) => {
            roomOptionsData.push({
              'PG Property ID': property.id,
              'PG Location': property.location || '',
              'PG Type': property.pgType || '',
              'Room Name': room.roomName || `Room ${index + 1}`,
              'Room Type': room.isShared ? 'Shared' : 'Personal',
              'Shared Count': room.isShared ? room.sharedCount || 0 : 1,
              'Toilet Type': room.isSharedToilet ? 'Shared' : 'Personal',
              'Toilet Shared Count': room.isSharedToilet ? room.toiletSharedCount || 0 : 1,
              'Monthly Price': room.price || 0,
              'Quarterly Price': room.quarterlyPrice || 0,
              'Annual Price': room.annualPrice || 0,
              'Security Deposit': room.securityDeposit || 0,
              'Included Facilities': Array.isArray(room.includedFacilities) ? room.includedFacilities.join(', ') : '',
              'Excluded Facilities': Array.isArray(room.excludedFacilities) ? room.excludedFacilities.join(', ') : '',
              'Created At': property.createdAt ? new Date(property.createdAt.seconds * 1000).toLocaleDateString() : ''
            });
          });
        }
      });
      
      return roomOptionsData;
    } catch (error) {
      console.error('Get PG room options data error:', error);
      throw error;
    }
  },

  // Get meal plan data
  getMealPlanData: async (filters = {}) => {
    try {
      const properties = await pgService.getAll(filters);
      const mealPlanData = [];
      
      properties.forEach(property => {
        if (property.mealPlan && property.mealPlan.weekly) {
          const weekly = property.mealPlan.weekly;
          const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
          
          days.forEach((day, dayIndex) => {
            const dayData = weekly[dayIndex];
            if (dayData) {
              ['breakfast', 'lunch', 'dinner'].forEach(meal => {
                if (dayData[meal] && dayData[meal].length > 0) {
                  dayData[meal].forEach((item, itemIndex) => {
                    mealPlanData.push({
                      'PG Property ID': property.id,
                      'PG Location': property.location || '',
                      'Day': day,
                      'Meal': meal.charAt(0).toUpperCase() + meal.slice(1),
                      'Item': item,
                      'Item Index': itemIndex + 1,
                      'Created At': property.createdAt ? new Date(property.createdAt.seconds * 1000).toLocaleDateString() : ''
                    });
                  });
                }
              });
            }
          });
        }
      });
      
      return mealPlanData;
    } catch (error) {
      console.error('Get meal plan data error:', error);
      throw error;
    }
  },

  // Get analytics data
  getAnalyticsData: async () => {
    try {
      const [rentData, pgData, userData] = await Promise.all([
        dataSheetService.getRentData(),
        dataSheetService.getPGData(),
        dataSheetService.getPaidUsersData()
      ]);

      const analytics = {
        summary: {
          'Total Rent Properties': rentData.length,
          'Total PG Properties': pgData.length,
          'Total Properties': rentData.length + pgData.length,
          'Total Users': userData.length,
          'Active Users': userData.filter(user => user.Status === 'Active' || user.Status === 'new').length,
          'Converted Users': userData.filter(user => user.Status === 'converted').length
        },
        rentAnalytics: {
          'Average Rent Price': rentData.length > 0 ? 
            Math.round(rentData.reduce((sum, prop) => sum + (prop['Rent Price'] || 0), 0) / rentData.length) : 0,
          'Properties with Bathroom': rentData.filter(prop => prop['With Bathroom'] === 'Yes').length,
          'Properties with Balcony': rentData.filter(prop => prop['With Balcony'] === 'Yes').length,
          'Furnished Properties': rentData.filter(prop => prop['Furnished'] === 'Yes').length
        },
        pgAnalytics: {
          'Average Min Price': pgData.length > 0 ? 
            Math.round(pgData.reduce((sum, prop) => sum + (prop['Min Price'] || 0), 0) / pgData.length) : 0,
          'Average Max Price': pgData.length > 0 ? 
            Math.round(pgData.reduce((sum, prop) => sum + (prop['Max Price'] || 0), 0) / pgData.length) : 0,
          'Boys PG': pgData.filter(prop => prop['PG Type'] === 'boys').length,
          'Girls PG': pgData.filter(prop => prop['PG Type'] === 'girls').length,
          'Co-living PG': pgData.filter(prop => prop['PG Type'] === 'co_living').length
        },
        userAnalytics: {
          'By Status': userData.reduce((acc, user) => {
            acc[user.Status] = (acc[user.Status] || 0) + 1;
            return acc;
          }, {}),
          'By Location': userData.reduce((acc, user) => {
            const location = user.Location || 'Unknown';
            acc[location] = (acc[location] || 0) + 1;
            return acc;
          }, {}),
          'By Property Type': userData.reduce((acc, user) => {
            const type = user['Property Type'] || 'Unknown';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
          }, {})
        }
      };

      return analytics;
    } catch (error) {
      console.error('Get analytics data error:', error);
      throw error;
    }
  }
};

// Export utilities
export const exportUtils = {
  // Convert data to CSV format
  convertToCSV: (data, filename = 'export.csv') => {
    if (!data || data.length === 0) {
      return { csvContent: '', filename };
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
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

    return { csvContent, filename };
  },

  // Download CSV file
  downloadCSV: (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  },

  // Convert data to JSON format
  convertToJSON: (data, filename = 'export.json') => {
    const jsonContent = JSON.stringify(data, null, 2);
    return { jsonContent, filename };
  },

  // Download JSON file
  downloadJSON: (jsonContent, filename) => {
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  },

  // Generate PDF content (basic HTML to PDF conversion)
  generatePDFContent: (data, title = 'Data Export') => {
    if (!data || data.length === 0) {
      return '<html><body><h1>No data available</h1></body></html>';
    }

    const headers = Object.keys(data[0]);
    const tableRows = data.map(row => 
      `<tr>${headers.map(header => `<td>${row[header] || ''}</td>`).join('')}</tr>`
    ).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; }
          table { border-collapse: collapse; width: 100%; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          tr:nth-child(even) { background-color: #f9f9f9; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <p>Total Records: ${data.length}</p>
        <table>
          <thead>
            <tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    return htmlContent;
  },

  // Download PDF (requires html2pdf library)
  downloadPDF: async (htmlContent, filename = 'export.pdf') => {
    try {
      // Dynamically import html2pdf
      const html2pdf = (await import('html2pdf.js')).default;
      
      const opt = {
        margin: 0.5,
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' }
      };

      // Create a temporary element to hold the HTML content
      const element = document.createElement('div');
      element.innerHTML = htmlContent;
      element.style.position = 'absolute';
      element.style.left = '-9999px';
      document.body.appendChild(element);

      await html2pdf().set(opt).from(element).save();
      
      // Clean up
      document.body.removeChild(element);
    } catch (error) {
      console.error('PDF generation error:', error);
      // Fallback: open in new window for printing
      const newWindow = window.open('', '_blank');
      newWindow.document.write(htmlContent);
      newWindow.document.close();
      newWindow.print();
    }
  }
};
