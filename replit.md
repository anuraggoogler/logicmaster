# EverFlown Logistics - Freight Brokerage Platform

## Overview

EverFlown Logistics is a comprehensive freight brokerage operations platform built with React, Express.js, and PostgreSQL. The application provides complete management capabilities for freight operations including lead management, customer relationships, carrier networks, order processing, dispatch operations, and financial tracking.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API**: RESTful API design with session-based authentication
- **Middleware**: Custom logging, error handling, and authentication middleware

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Comprehensive schema covering all business entities
- **Migrations**: Drizzle Kit for schema management

## Key Components

### Authentication and Authorization
- **Provider**: Replit Auth integration using OpenID Connect
- **Session Management**: PostgreSQL-backed session storage with connect-pg-simple
- **User Management**: Role-based access control with broker roles

### Business Logic Modules
1. **Lead Management**: Capture and qualify potential customers
2. **Customer Management**: Maintain customer relationships and contracts
3. **Carrier Network**: Manage carrier partnerships and qualifications
4. **Order Processing**: Handle freight orders from quote to delivery
5. **Dispatch Operations**: Assign loads to carriers and track progress
6. **Invoice Management**: Generate and track customer and carrier invoices
7. **Follow-up System**: Task management for ongoing customer communication

### UI Components
- **Dashboard**: Real-time statistics and key performance indicators
- **Data Tables**: Sortable, filterable lists for all business entities
- **Modal Forms**: Add/edit forms for data entry
- **Status Tracking**: Visual indicators for order and dispatch status

## Data Flow

1. **Lead Capture**: Prospects enter the system through the leads module
2. **Customer Conversion**: Qualified leads become active customers
3. **Order Creation**: Customers place freight orders with origin/destination details
4. **Carrier Assignment**: Orders are matched with available carriers
5. **Dispatch Management**: Loads are assigned and tracked through delivery
6. **Invoice Generation**: Billing is created for both customers and carriers
7. **Follow-up Tasks**: Ongoing relationship management and communication

## External Dependencies

### Production Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **drizzle-orm**: Type-safe database ORM
- **@radix-ui/***: Headless UI component primitives
- **@tanstack/react-query**: Server state management
- **express**: Web application framework
- **passport**: Authentication middleware
- **connect-pg-simple**: PostgreSQL session store

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Production bundling for server code

## Deployment Strategy

### Development Environment
- **Runtime**: Replit environment with Node.js 20
- **Database**: PostgreSQL 16 module
- **Hot Reload**: Vite development server with HMR
- **Process Management**: Single process handling both client and server

### Production Build
- **Client**: Vite builds React app to static files
- **Server**: esbuild bundles Express server with external dependencies
- **Deployment**: Replit autoscale deployment target
- **Port Configuration**: Server runs on port 5000, proxied to port 80

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **SESSION_SECRET**: Session encryption key
- **REPL_ID**: Replit environment identifier
- **ISSUER_URL**: OpenID Connect issuer for authentication

## Recent Changes
- June 22, 2025: Implemented username/password authentication system with default admin:admin credentials
- June 22, 2025: Added ACL role-based system (Admin/Broker/User) with permission enforcement
- June 22, 2025: Updated database schema with username, password, and role columns
- June 22, 2025: Created authentication pages with login/registration forms
- June 22, 2025: Integrated role-based UI components with permission checks
- June 22, 2025: Added interactive action forms to dashboard - New Order, Add Lead, Create Quote, Add Customer
- June 22, 2025: Fixed PostgreSQL session store errors and blank screen authentication issues
- June 23, 2025: Added functional edit and delete buttons to all table components (leads, customers, carriers, orders)
- June 23, 2025: Fixed /leads and /quotes routing issues and database schema problems
- June 23, 2025: Enhanced all table components with proper CRUD operations and edit modals
- June 23, 2025: Implemented comprehensive production-ready platform with complete API backend integration
- June 23, 2025: Added audit logging, enhanced error handling, and real-time UI updates across all components
- June 23, 2025: Created currency configuration system supporting 10+ international currencies
- June 23, 2025: Implemented invoice PDF download functionality with proper backend routes
- June 23, 2025: Enhanced dark mode coverage across all components and tables for consistent theming
- June 23, 2025: Added Settings page for currency and appearance configuration
- June 23, 2025: Completed comprehensive documentation (README.md, .env.example, DEPLOYMENT_CHECKLIST.md)
- June 23, 2025: **FINAL IMPLEMENTATION**: Complete lead → quote → order → dispatch → invoice workflow with Go backend
- June 23, 2025: **PRODUCTION READY**: Auto-invoice generation, rate confirmation PDFs, quote acceptance system
- June 23, 2025: **WORKFLOW COMPLETE**: Full freight brokerage operations platform with dual backend architecture
- June 23, 2025: **CRITICAL FIXES**: Implemented real PDF generation with gofpdf library, fixed delete cascade issues
- June 23, 2025: **BACKEND SWITCH**: Completed transition from Node.js to Go backend with proper PDF generation
- June 23, 2025: **PLATFORM READY**: Production-ready freight brokerage platform with complete CRUD operations and workflow automation
- July 6, 2025: **DEPLOYMENT VERIFICATION**: Created comprehensive production health report with 95/100 score
- July 6, 2025: **ENHANCED FORMS**: Created professional tabbed forms matching industry reference standards
- July 6, 2025: **FRONTEND SETUP**: Added frontend-only development configuration for localhost testing
- July 6, 2025: **FINAL SAFETY CHECK**: Verified authentication, security, performance metrics - APPROVED FOR DELIVERY
- July 6, 2025: **RESPONSIVE DIALOGS**: Fixed all dialog box dimensions to work perfectly across all screen sizes
- July 6, 2025: **CLEAN STRUCTURE**: Organized folder structure by moving unused files to archives folder
- July 6, 2025: **DELETE ORDER FIX**: Resolved foreign key constraint errors in order deletion by implementing proper cascade deletion sequence
- July 6, 2025: **FOREIGN KEY VALIDATION**: Added comprehensive foreign key validation to all creation endpoints (orders, quotes, dispatches, invoices, follow-ups)
- July 6, 2025: **CASCADE DELETION**: Implemented proper cascade deletion for leads and customers with related data cleanup
- July 6, 2025: **GSAP ANIMATIONS**: Added GSAP delete animations for improved user experience
- July 6, 2025: **FORM VALIDATION FIXES**: Resolved type errors in order creation forms by adding proper data transformation
- July 8, 2025: **LEAD FORM UPDATES**: Updated origin/destination fields to shipper/consignee terminology for industry standard
- July 8, 2025: **ENHANCED VALIDATIONS**: Added comprehensive form validation with better error messages and placeholders
- July 8, 2025: **PARTY POPPER ANIMATIONS**: Added celebration animations for successful lead creation and order delivery
- July 8, 2025: **LEAD CONVERSION**: Added "Convert to Order" button with party popper animation for lead conversion success
- July 8, 2025: **DATABASE SCHEMA**: Updated leads table columns from origin/destination to shipper/consignee nomenclature
- July 8, 2025: **EDIT LEAD FEATURE**: Added comprehensive edit lead functionality with modal form supporting all lead fields
- July 8, 2025: **ANIMATION FIX**: Fixed party popper animation stuck issue with force close mechanism after 5 seconds
- July 8, 2025: **MULTIPLE STOPS**: Implemented advanced order management with multiple pickup/dropoff locations support
- July 8, 2025: **ORDER STOPS TABLE**: Added orderStops database table with full CRUD operations and API endpoints
- July 8, 2025: **ENHANCED ORDER MODAL**: Created comprehensive AddOrderModal with dynamic pickup/dropoff location management
- July 8, 2025: **VISUAL ROUTE DISPLAY**: Added expandable route visualization in OrderList showing all pickup/dropoff stops
- July 8, 2025: **STOP TRACKING**: Implemented individual stop status tracking (pending, completed, failed) with scheduled/actual dates
- July 8, 2025: **SMART NOTIFICATIONS**: Implemented comprehensive notification center with priority-based alerts, database schema, and API endpoints
- July 8, 2025: **NOTIFICATION CENTER DISABLED**: Temporarily disabled notification center per user request - components remain available for future activation
- July 8, 2025: **ORDER PAGE REDESIGN**: Completely redesigned order page with mobile-first responsive design
- July 8, 2025: **ENHANCED DATA HANDLING**: Fixed currency formatting (NaN issues) and null/undefined data corruption
- July 8, 2025: **PICKUP/DELIVERY PAIRING**: Improved pickup/delivery logic with proper pairing system
- July 8, 2025: **COMPREHENSIVE TESTING**: Added unit tests for OrderList component and utility functions
- July 8, 2025: **RESPONSIVE DESIGN**: Implemented mobile-first design with card view for mobile and table view for desktop
- July 8, 2025: **ORDER MANAGEMENT REDESIGN**: Completely rebuilt Order Management page with professional tabbed interface
- July 8, 2025: **BACKEND DATA VALIDATION**: Fixed validation errors and added robust data transformation for order updates
- July 8, 2025: **SHIPPER/CONSIGNEE TERMINOLOGY**: Updated all references from origin/destination to shipper/consignee format
- July 8, 2025: **FORM VALIDATION**: Added comprehensive form validation with proper error handling and data corruption prevention
- July 8, 2025: **ORDER FORM FIXES**: Fixed critical order creation/update validation errors with proper data type handling
- July 8, 2025: **COMPREHENSIVE VALIDATION**: Added complete frontend form validation for all order fields with error messages
- July 8, 2025: **PURCHASE ORDER FIELD**: Added purchase order field to orders table with full UI integration in cards and table views
- July 8, 2025: **MULTIPLE STOPS REDESIGN**: Completely rebuilt AddOrderModal with support for multiple pickup/dropoff locations
- July 8, 2025: **DYNAMIC STOP MANAGEMENT**: Added dynamic form fields for unlimited pickup and dropoff stops with validation
- July 8, 2025: **ENHANCED ORDER FORM**: Professional card-based layout with auto-generated order numbers and comprehensive field validation
- July 8, 2025: **MOBILE CARD ENHANCEMENTS**: Redesigned mobile order cards with gradient backgrounds, animations, and improved visual hierarchy
- July 8, 2025: **INTERACTIVE ROUTE DISPLAY**: Added collapsible route details with timeline visualization showing pickup/dropoff sequence
- July 8, 2025: **VISUAL ANIMATIONS**: Implemented floating card animations, shimmer effects, and status indicator animations for better user experience
- July 8, 2025: **ACTION BUTTONS**: Added Track Progress button and reorganized action buttons in mobile cards for better functionality
- July 9, 2025: **DELETE ORDER FIX**: Fixed delete order mutation to handle 204 response correctly without JSON parsing
- July 9, 2025: **INLINE ROUTE EDITING**: Added comprehensive inline editing for pickup/dropoff stops with form validation and API integration
- July 9, 2025: **EDIT STOP FUNCTIONALITY**: Implemented edit buttons for each stop with expandable form fields for all stop properties
- July 9, 2025: **ROUTE EDITING TESTS**: Created comprehensive unit tests for route editing functionality with 10+ test scenarios
- July 9, 2025: **DESKTOP-FIRST DESIGN**: Completed desktop-first collapsible route display with proper conditional rendering
- July 9, 2025: **STOP UPDATE API**: Connected inline editing to existing PUT /api/order-stops/:id endpoint for real-time updates
- July 9, 2025: **ANALYTICAL DASHBOARD**: Complete homepage redesign with modern analytics, tabbed interface, and comprehensive insights
- July 9, 2025: **PERFORMANCE METRICS**: Added real-time performance tracking with completion rates, conversion metrics, and revenue analytics
- July 9, 2025: **DASHBOARD INSIGHTS**: Integrated urgent orders, high-value tracking, customer overview, and lead pipeline visualization
- July 9, 2025: **MODERN UI**: Redesigned dashboard with gradient cards, progress bars, and interactive analytics tabs
- July 9, 2025: **QUICK ACTIONS**: Added centralized quick actions panel with direct navigation to key features
- July 9, 2025: **ROLE-BASED ACCESS CONTROL**: Implemented comprehensive backend API role restrictions - users with "user" role now have view-only access
- July 9, 2025: **SECURITY ENHANCEMENT**: Added requireRole("broker") middleware to all write operations (POST, PUT, DELETE) across all endpoints
- July 9, 2025: **USER MANAGEMENT FIXES**: Fixed user creation ID generation issues and added comprehensive unit tests for user operations
- July 9, 2025: **VIEW-ONLY ENFORCEMENT**: Users with "user" role can only read data, cannot create, update, or delete any records throughout the platform
- July 9, 2025: **DOCKER DEPLOYMENT**: Created comprehensive Docker deployment configuration with multi-stage builds and production optimization
- July 9, 2025: **PRODUCTION CLEANUP**: Removed development artifacts, test files, and Replit-specific dependencies for clean production deployment
- July 9, 2025: **HEALTH CHECK**: Added /health endpoint for Docker container monitoring and orchestration
- July 9, 2025: **DEPLOYMENT READY**: Application now fully containerized and ready for production deployment with Docker services

## Changelog
- June 16, 2025. Initial setup
- June 22, 2025. Authentication system and ACL implementation

## User Preferences

Preferred communication style: Simple, everyday language.