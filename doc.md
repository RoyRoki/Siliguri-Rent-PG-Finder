---

# Functional Requirements Document (FRD)

**Project Name:** Siliguri Rent & PG Finder

**Prepared For:** Siliguri Easy Broker

**Prepared By:** Roki

**Date:** 25/09/2025

---

## 1. Introduction

### 1.1 Purpose

The purpose of this project is to build a **city-level rental and PG search platform** for **Siliguri**. The system connects property owners/PG providers with users who are seeking rental accommodation or PG options.

### 1.2 Scope

The platform includes:

- **Admin Website** (powered by Firebase) for property and user management.
- **User Website** (modern UI) for browsing, searching, and filtering PGs and rental rooms.
- **Data Management Modules** for Rent, PG, and CRM.

Target audience: students, working professionals, and families in Siliguri.

---

## 2. System Overview

- **Frontend (User Website):**
    - Responsive, SEO-friendly web app with search, filter, and property display.
- **Admin Website:**
    - Firebase-backed admin panel for property CRUD, PG CRUD, user management, and CRM.
- **Database:** Firebase Firestore (or Realtime DB) for structured storage.
- **Media Hosting:** Firebase Storage for images/videos.
- **Authentication:** Firebase Auth (Email/Password, Phone).
- **Maps Integration:** Google Maps for location links.

---

## 3. Functional Requirements

### 3.1 Admin Website

### 3.1.1 Rent Module

- **Add Rent Property** with fields:
    - Sub-location (drop-down or text)
    - Room size (sq.ft or dimension)
    - Photos & videos (multi-upload)
    - With/without bathroom
    - With/without balcony
    - Furnished/unfurnished (checkbox with included/excluded items)
    - Floor number
    - Near road (Yes/No)
    - Rent price, Security deposit
    - Property owner name & mobile number
    - Google Map location link
    - Additional notes
- **CRUD Operations:**
    - Create, Read, Update, Delete rental property records.
    - Property ID auto-generated.

### 3.1.2 PG Module

- **Add PG Property** with fields:
    - Type: Boys/Girls/Co-living
    - Meal Plan: Weekly meal table (7 days × meals × items)
    - Room Options:
        - Room name (ex: Standard Room, Deluxe Room)
        - Shared (number of people) or Personal
        - Shared toilet (number of persons) or Personal toilet
        - Included facilities (WiFi, Laundry, etc.)
        - Excluded facilities
        - Price plan for each room (monthly/quarterly/annual)
        - Security deposit
    - Location (sub-location + Google Maps link)
    - Photos & videos
- **CRUD Operations:**
    - Create, Read, Update, Delete PG records.
    - Auto-generate PG ID.

### 3.1.3 DataSheet Management

- **Rent & PG DataSheet:**
    - Display Rent/PG ID, property owner’s contact (mobile/email), location, price plan.
    - Export to CSV/PDF.
- **Paid Users DataSheet (CRM):**
    - User details: Name, Phone, Email, WhatsApp, Location
    - Payment history: Paid amount + Date
    - CRUD for users (add/edit/delete)
    - Export reports

### 3.1.4 CRM Module

- Store user interaction data:
    - User name, phone number, email, WhatsApp, search history, preferred location, budget.
- Basic lead management: status (new, contacted, converted).

---

### 3.2 User Website

### 3.2.1 Homepage

- Banner search with **filters:**
    - Rent/PG/Both
    - Location selector (Siliguri sub-locations)
    - Price range slider
    - Room size / Shared vs Personal
    - Amenities (balcony, bathroom, furnished, WiFi, meals included, etc.)
- Featured listings (highlighted properties).
- Quick buttons: “Find PG” / “Find Rent”

### 3.2.2 Property Listing Page

- Card-based design with:
    - Photos + short video thumbnail
    - Property type (Rent/PG) tag
    - Price & security deposit
    - Key highlights (balcony, bathroom, floor, furnished)
    - Location preview (with Google Map mini-popup)
    - CTA: “View Details”

### 3.2.3 Property Detail Page

- Full details of rent/PG property.
- Image carousel + video player.
- Amenities breakdown.
- Meal plan (for PG) displayed as a **weekly table**.
- Room options with price plans.
- Google Maps location embedded.
- Contact Section:
    - Phone number
    - WhatsApp button (deep link)
    - Email link
- "Register for updates" form (phone/email).

### 3.2.4 User Registration & Updates

- Simple registration (name, phone/email).
- User subscribed to updates on new properties (via email/WhatsApp).

### 3.2.5 Modern Website Components

- Mobile-first design (PWA ready).
- Infinite scroll / pagination for listings.
- Smart recommendations (“Similar PGs near your location”).
- Share property on WhatsApp/social.

---

## 4. Non-Functional Requirements

- **Performance:** Pages should load in <2s with optimized images.
- **Security:** Firebase Auth for admin, SSL for frontend, secured Firestore rules.
- **Scalability:** Should handle at least 10K properties and 50K users.
- **SEO & Analytics:** SEO meta tags, Google Analytics integration.
- **Data Backup:** Firebase automated backups.

---

## 5. User Roles & Permissions

- **Admin:** Full CRUD on Rent, PG, DataSheet, CRM.
- **Sub-Admin (optional):** Limited CRUD (no delete).
- **User (Frontend):** View/search/filter properties, register for updates.

---

## 6. Deliverables

- Admin Website (Firebase + React/Next.js).
- User Website (Modern UI, responsive, SEO-optimized).
- Database setup with Firestore.
- Documentation & Deployment.