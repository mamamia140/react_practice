# Device Management Dashboard

## Overview

The Device Management Dashboard is a comprehensive web application for managing all domain entities in the REST API system. It provides a modern, responsive interface for CRUD operations on Users, Devices, Groups, Locations, and Audit logs.

## Features

### 🔐 Secure Authentication

- JWT token-based authentication
- Secure token storage (no localStorage)
- Automatic token expiration handling
- Protected routes

### 📊 Dashboard Overview

- **Statistics Cards**: Real-time counts of all entities
- **Tabbed Interface**: Organized management for each entity type
- **Responsive Design**: Works on desktop and mobile devices

### 👥 User Management

- **Create Users**: Add new users with roles (Observer, Operator, Admin)
- **Edit Users**: Modify user information and roles
- **Delete Users**: Remove users from the system
- **View Users**: Display user details in a table format

### 🔧 Device Management

- **Create Devices**: Add new devices with type, status, and relationships
- **Edit Devices**: Modify device properties and relationships
- **Delete Devices**: Remove devices from the system
- **Status Management**: Track device status (Active, Inactive, Maintenance)
- **Relationship Management**: Link devices to groups and locations

### 👥 Group Management

- **Create Groups**: Add new device groups
- **Edit Groups**: Modify group information
- **Delete Groups**: Remove groups from the system
- **Description Support**: Rich text descriptions for groups

### 📍 Location Management

- **Create Locations**: Add new locations with address details
- **Edit Locations**: Modify location information
- **Delete Locations**: Remove locations from the system
- **Address Management**: Full address support (address, city, country)

### 📋 Audit Logs

- **View Audits**: Display all audit records
- **Action Tracking**: Monitor user actions
- **User Attribution**: Link audits to specific users
- **Timestamp Tracking**: Full audit trail with timestamps

## Entity Relationships

Based on the domain model:

```
User (1) ←→ (0..*) Device (Controlled By)
Device (0..*) ←→ (1) Group (Belongs To)
Device (0..*) ←→ (1) Location (Located In)
User (1) ←→ (0..*) Audit (Belongs To)
```

## API Endpoints

The dashboard interacts with the following REST API endpoints:

### Users

- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Devices

- `GET /api/devices` - List all devices
- `POST /api/devices` - Create new device
- `PUT /api/devices/{id}` - Update device
- `DELETE /api/devices/{id}` - Delete device

### Groups

- `GET /api/groups` - List all groups
- `POST /api/groups` - Create new group
- `PUT /api/groups/{id}` - Update group
- `DELETE /api/groups/{id}` - Delete group

### Locations

- `GET /api/locations` - List all locations
- `POST /api/locations` - Create new location
- `PUT /api/locations/{id}` - Update location
- `DELETE /api/locations/{id}` - Delete location

### Audits

- `GET /api/audits` - List all audit logs

## User Interface

### Navigation

- **Top Bar**: Dashboard title and logout button
- **Statistics Cards**: Entity counts at the top
- **Tab Navigation**: Switch between entity types
- **Action Buttons**: Add, Edit, Delete operations

### Data Tables

- **Sortable Columns**: Click to sort data
- **Status Indicators**: Color-coded chips for status/role
- **Action Buttons**: View, Edit, Delete for each row
- **Responsive Design**: Adapts to screen size

### Forms

- **Modal Dialogs**: Create and edit forms
- **Validation**: Client-side form validation
- **Relationship Selectors**: Dropdown menus for related entities
- **Real-time Updates**: Forms update immediately after submission

## Security Features

### Authentication

- JWT token management
- Secure API client
- Automatic token refresh
- Session management

### Authorization

- Role-based access control
- Protected routes
- Secure API calls
- Audit logging

### Data Protection

- No sensitive data in localStorage
- Secure token storage
- HTTPS-only API calls
- Input validation

## Usage

### Getting Started

1. **Login**: Use username/password to authenticate
2. **Navigate**: Use tabs to switch between entity types
3. **Manage**: Use action buttons to perform CRUD operations
4. **Monitor**: View statistics and audit logs

### Common Operations

#### Adding a Device

1. Click "Devices" tab
2. Click "Add Device" button
3. Fill in device details
4. Select group and location
5. Click "Create"

#### Managing Users

1. Click "Users" tab
2. Use action buttons to manage users
3. Assign appropriate roles
4. Monitor user activity

#### Viewing Audit Logs

1. Click "Audits" tab
2. View all system activities
3. Filter by user or action type
4. Monitor system security

## Technical Stack

- **Frontend**: React 18 with TypeScript
- **UI Framework**: Material-UI (MUI)
- **State Management**: React Hooks
- **Routing**: React Router v6
- **HTTP Client**: Fetch API with custom wrapper
- **Authentication**: JWT with secure storage

## File Structure

```
src/
├── components/
│   ├── AuthPage.tsx      # Login/Register page
│   ├── Dashboard.tsx     # Main dashboard component
│   └── HomePage.tsx      # Redirect component
├── utils/
│   ├── auth.ts          # Secure authentication utilities
│   └── api.ts           # Secure API client
└── App.tsx              # Main app with routing
```

## Future Enhancements

- **Advanced Filtering**: Search and filter capabilities
- **Bulk Operations**: Multi-select and bulk actions
- **Export Features**: CSV/PDF export functionality
- **Real-time Updates**: WebSocket integration
- **Advanced Analytics**: Charts and reporting
- **Mobile App**: React Native version
- **Offline Support**: Service worker for offline access

This dashboard provides a complete solution for managing the device management system with a focus on security, usability, and maintainability.
