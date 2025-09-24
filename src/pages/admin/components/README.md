# CRM Management Module Components

This directory contains reusable components for the CRM Management system in the Siliguri Rent & PG Finder admin panel.

## Components Overview

### 1. LeadForm.jsx
A comprehensive form component for creating and editing leads.

**Features:**
- Form validation with required fields
- Support for all lead properties (name, phone, email, WhatsApp, location, budget, property type, source, notes)
- Loading states and disabled states
- Customizable title and submit button text

**Props:**
- `lead`: Lead object with form data
- `setLead`: Function to update lead state
- `onSubmit`: Function called when form is submitted
- `onCancel`: Function called when cancel button is clicked
- `isLoading`: Boolean to show loading state
- `title`: Optional custom title for the form

### 2. LeadDetails.jsx
A detailed view component for displaying lead information and managing interactions.

**Features:**
- Complete lead information display
- Status management with clickable status buttons
- Interaction history display
- Quick action buttons for adding interactions
- Responsive layout with contact and preference sections

**Props:**
- `lead`: Lead object to display
- `onStatusUpdate`: Function called when status is updated
- `onAddInteraction`: Function called when add interaction is clicked
- `onEdit`: Function called when edit is clicked

### 3. InteractionForm.jsx
A form component for adding new interactions to leads.

**Features:**
- Multiple interaction types (call, email, WhatsApp, meeting, etc.)
- Priority levels and outcome tracking
- Follow-up date scheduling
- Detailed notes section
- Lead context display

**Props:**
- `interaction`: Interaction object with form data
- `setInteraction`: Function to update interaction state
- `onSubmit`: Function called when form is submitted
- `onCancel`: Function called when cancel button is clicked
- `isLoading`: Boolean to show loading state
- `leadName`: Optional lead name for context

### 4. AnalyticsDashboard.jsx
A comprehensive analytics dashboard component for CRM metrics.

**Features:**
- Key metrics cards with trend indicators
- Lead status distribution charts
- Location-based analytics
- User registration statistics
- Recent activity table
- Conversion rate calculations

**Props:**
- `analytics`: Analytics data object
- `registrations`: User registration data array

## Usage Examples

### Basic Lead Form
```jsx
import LeadForm from './components/LeadForm';

const [lead, setLead] = useState({
  name: '',
  phone: '',
  email: '',
  // ... other fields
});

<LeadForm
  lead={lead}
  setLead={setLead}
  onSubmit={handleSubmit}
  onCancel={handleCancel}
  isLoading={loading}
/>
```

### Lead Details View
```jsx
import LeadDetails from './components/LeadDetails';

<LeadDetails
  lead={selectedLead}
  onStatusUpdate={handleStatusUpdate}
  onAddInteraction={handleAddInteraction}
  onEdit={handleEdit}
/>
```

### Analytics Dashboard
```jsx
import AnalyticsDashboard from './components/AnalyticsDashboard';

<AnalyticsDashboard
  analytics={analyticsData}
  registrations={registrationData}
/>
```

## Styling

All components use Tailwind CSS classes and follow the existing design system:
- Consistent color scheme with primary, secondary, and status colors
- Responsive grid layouts
- Hover states and transitions
- Loading and disabled states
- Form validation styling

## Integration

These components are designed to work seamlessly with:
- The existing UI component library (`src/components/ui/`)
- The CRM service layer (`src/services/crmService.js`)
- The main CRM Management page (`src/pages/admin/CRMManagement.jsx`)

## Future Enhancements

Potential improvements for these components:
- Advanced filtering and sorting capabilities
- Bulk operations for leads
- Export functionality for analytics
- Real-time updates with WebSocket integration
- Advanced charting with Chart.js or similar
- Mobile-optimized layouts
- Accessibility improvements (ARIA labels, keyboard navigation)
