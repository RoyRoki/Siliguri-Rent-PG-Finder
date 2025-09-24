# DataSheet Module Documentation

## Overview

The DataSheet Module is a comprehensive data management and export system for the Siliguri Rent & PG Finder platform. It provides administrators with powerful tools to view, manage, and export property and user data in various formats.

## Features

### 1. Property Data Management
- **All Properties**: Combined view of rent and PG properties
- **Rent Properties**: Dedicated rent property data with detailed information
- **PG Properties**: PG-specific data including room options and meal plans
- **Room Options**: Detailed breakdown of PG room configurations
- **Meal Plans**: Weekly meal plan data for PG properties

### 2. User & CRM Management
- **Leads Management**: Complete lead lifecycle management
- **User Registrations**: Website registration data
- **Combined User View**: Unified view of all user data
- **Lead Status Tracking**: Track lead progression through sales funnel
- **Contact Management**: Phone, email, and WhatsApp integration

### 3. Analytics Dashboard
- **Summary Statistics**: Key metrics and counts
- **Property Analytics**: Rent and PG property insights
- **User Analytics**: Lead and registration analytics
- **Status Distribution**: Visual representation of data distribution
- **Location-based Analytics**: Geographic data insights

### 4. Export Capabilities
- **CSV Export**: Structured data export for spreadsheet applications
- **JSON Export**: Machine-readable data format
- **PDF Export**: Professional reports with formatting
- **Bulk Export**: Export large datasets efficiently

## Data Structure

### Rent Properties Export Fields
- Property ID, Type, Location, Sub Location
- Room Size, Rent Price, Security Deposit
- Amenities (Bathroom, Balcony, Furnished)
- Floor Number, Near Road status
- Owner Information (Name, Mobile, Email)
- Google Maps Link, Description
- Creation/Update timestamps, Active status

### PG Properties Export Fields
- Property ID, Type, PG Type (Boys/Girls/Co-living)
- Location, Sub Location, Price Range
- Owner Information, Google Maps Link
- Room Options Count, Meal Plan Availability
- Amenities, Description
- Creation/Update timestamps, Active status

### User/Lead Export Fields
- User ID, Name, Contact Information
- Location, Budget Range, Property Type
- Status, Source, Type (Lead/Registration)
- Creation/Update timestamps
- Interaction count, Notes

## Technical Implementation

### Services
- `dataSheetService.js`: Core data export and processing
- `crmService.js`: CRM and lead management
- `propertyService.js`: Property data management

### Components
- `DataSheet.jsx`: Main data sheet interface
- `CRMDataSheet.jsx`: Dedicated CRM management interface

### Export Utilities
- CSV conversion with proper escaping
- JSON formatting with metadata
- PDF generation using html2pdf.js
- File download handling

## Usage

### Accessing DataSheet Module
1. Navigate to Admin Panel
2. Click on "Data Sheet" in the sidebar
3. Select desired data type from tabs

### Exporting Data
1. Select the data type you want to export
2. Click on the desired export format (CSV, JSON, PDF)
3. Confirm the export in the modal
4. File will be downloaded automatically

### Managing CRM Data
1. Switch to "CRM Management" tab
2. Add new leads using the "Add Lead" button
3. Edit existing leads by clicking "Edit"
4. Update lead status using the dropdown
5. Filter leads by status and location

### Viewing Analytics
1. Switch to "Analytics" tab
2. View summary statistics and charts
3. Analyze property and user data trends
4. Export analytics data if needed

## Configuration

### Dependencies
- `html2pdf.js`: PDF generation
- `firebase`: Data storage and retrieval
- `react`: UI framework
- `tailwindcss`: Styling

### Environment Setup
Ensure Firebase configuration is properly set up in `src/config/firebase.js` with:
- Firestore database access
- Storage bucket access
- Authentication configuration

## Best Practices

### Data Export
- Use CSV for spreadsheet analysis
- Use JSON for data integration
- Use PDF for reports and presentations
- Export large datasets in batches

### CRM Management
- Regularly update lead status
- Add detailed notes for interactions
- Use consistent naming conventions
- Track lead sources for analytics

### Performance
- Pagination for large datasets
- Client-side filtering for better UX
- Lazy loading for better performance
- Error handling for failed operations

## Troubleshooting

### Common Issues
1. **Export fails**: Check browser permissions and file size
2. **Data not loading**: Verify Firebase configuration
3. **PDF generation issues**: Ensure html2pdf.js is loaded
4. **Permission errors**: Check Firebase security rules

### Error Handling
- All operations include try-catch blocks
- User-friendly error messages
- Fallback options for failed operations
- Console logging for debugging

## Future Enhancements

### Planned Features
- Advanced filtering and search
- Scheduled exports
- Email integration for reports
- Data visualization charts
- Custom report templates
- API endpoints for external access

### Performance Improvements
- Server-side pagination
- Caching mechanisms
- Background processing
- Real-time updates

## Support

For technical support or feature requests, please refer to the main project documentation or contact the development team.

---

*Last updated: January 2025*
*Version: 1.0.0*
