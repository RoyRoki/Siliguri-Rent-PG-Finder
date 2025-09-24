# Siliguri Rent & PG Finder

A comprehensive web application for finding rental accommodations and PG (Paying Guest) facilities in Siliguri, West Bengal. Built with React.js, Tailwind CSS, and Firebase.

## 🚀 Features

### User Website
- **Homepage** with search functionality and featured properties
- **Property Listings** with advanced filtering (location, price, amenities)
- **Property Details** with image galleries and contact information (hidden for privacy)
- **User Registration** for property updates and notifications
- **Responsive Design** optimized for all devices

### Admin Panel
- **Dashboard** with analytics and recent activity
- **Rent Management** - CRUD operations for rental properties
- **PG Management** - CRUD operations for PG accommodations
- **CRM System** - Lead management and customer interactions
- **Data Sheets** - Export functionality for properties and leads
- **Role-based Access Control** with Firebase Authentication

### Key Highlights
- **Privacy-First**: Users can only see general location areas (e.g., "Sevoke Road" instead of exact addresses)
- **Contact Protection**: Property owner contact details are hidden from public view
- **Firebase Backend**: Scalable cloud infrastructure with real-time updates
- **SEO Optimized**: Server-side rendering ready with proper meta tags
- **Mobile-First**: Responsive design with PWA capabilities

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **Backend**: Firebase (Authentication, Firestore, Storage, Hosting)
- **UI Components**: Custom component library with Headless UI
- **Icons**: Heroicons
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router v6
- **State Management**: Context API with useReducer

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase account
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Siliguri-Rent-PG-Finder
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable the following services:
   - Authentication (Email/Password)
   - Firestore Database
   - Storage
   - Hosting

3. Get your Firebase config from Project Settings
4. Update the `.env` file with your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Deploy Firestore Rules and Indexes
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (select existing project)
firebase init

# Deploy security rules and indexes
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 5. Create Admin User

In development, you can create an admin user by:
1. Running the app: `npm run dev`
2. Going to `/admin/login`
3. Using the "Fill Demo Credentials" button (dev mode only)
4. Or manually creating an admin user through Firebase Console

### 6. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── common/         # Layout components (Header, Footer, etc.)
│   ├── forms/          # Form components
│   └── ui/             # Basic UI components (Button, Input, etc.)
├── pages/              # Page components
│   ├── admin/          # Admin panel pages
│   └── user/           # Public website pages
├── services/           # Firebase service functions
├── contexts/           # React context providers
├── hooks/              # Custom React hooks
├── utils/              # Utility functions and helpers
├── constants/          # Constants and configuration
├── data/               # Mock data for development
└── routes/             # Routing configuration
```

## 🔐 Authentication & Roles

### Admin Users
- Full access to admin panel
- Can manage properties, leads, and data
- Protected routes with role-based access control

### Regular Users (Future Feature)
- Property search and browsing
- Registration for updates
- Basic profile management

## 🏠 Property Types

### Rent Properties
- Room details (size, floor, amenities)
- Furnishing status and included items
- Bathroom and balcony information
- Parking and security features
- Owner contact information (admin only)

### PG Properties
- Room sharing options (Single, Double, Triple, etc.)
- Meal plans with weekly menus
- PG type (Boys, Girls, Co-living)
- Facilities and rules
- Pricing for different room types

## 🎯 Key Features Implementation

### Privacy & Security
- Location privacy: Users see only area names, not exact addresses
- Contact protection: Phone/email hidden from public view
- Role-based access with Firebase Security Rules
- Input validation and sanitization

### Mock Data & Testing
- Comprehensive mock data for development
- Sample properties, leads, and user data
- Easy testing of all CRUD operations

### Responsive Design
- Mobile-first approach
- Optimized for tablets and desktops
- Touch-friendly interface elements

## 🚀 Deployment

### Firebase Hosting
```bash
# Build the project
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### Custom Domain (Optional)
1. Add your domain in Firebase Console
2. Configure DNS records
3. SSL certificate will be auto-generated

## 🧪 Development

### Available Scripts
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Environment Variables
Create a `.env` file with the following variables:
```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_NODE_ENV=development
```

## 📊 Database Schema

### Collections
- `users` - User profiles and roles
- `rents` - Rental property listings
- `pgs` - PG accommodation listings
- `leads` - Customer inquiries and lead management
- `user_registrations` - User signups for updates

### Security Rules
- Public read access for property listings
- Admin-only write access for properties
- Role-based access control for sensitive data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and queries:
- Email: info@siligurirents.com
- Phone: +91-9876543210
- WhatsApp: +91-9876543210

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Basic property listings
- ✅ Admin panel with CRUD operations
- ✅ User registration system
- ✅ Privacy-focused design

### Phase 2 (Planned)
- [ ] Advanced search and filters
- [ ] Property comparison feature
- [ ] WhatsApp/Email notifications
- [ ] Property owner dashboard

### Phase 3 (Future)
- [ ] Mobile app (React Native)
- [ ] Payment integration
- [ ] Virtual property tours
- [ ] AI-powered recommendations

---

**Made with ❤️ for Siliguri**