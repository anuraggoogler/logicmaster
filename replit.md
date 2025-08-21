# EverFlown Logistics - Freight Brokerage Platform

## Overview
EverFlown Logistics is a comprehensive freight brokerage operations platform designed to manage the entire freight lifecycle. It covers lead management, customer relationships, carrier networks, order processing, dispatch operations, and financial tracking. The platform aims to streamline freight operations, enhance efficiency, and provide complete oversight for brokerage businesses.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
### Frontend
- **Framework**: React 18 with TypeScript.
- **UI/UX**: Shadcn/ui components (built on Radix UI) and Tailwind CSS for a custom design system.
- **State Management**: TanStack Query for server state.
- **Routing**: Wouter for client-side navigation.
- **Build Tool**: Vite.

### Backend
- **Runtime**: Node.js with Express.js.
- **Language**: TypeScript with ES modules.
- **API**: RESTful API with session-based authentication.
- **Security**: Role-based access control (Admin, Broker, User) with comprehensive API role restrictions; "user" role has view-only access.

### Data Storage
- **Database**: PostgreSQL (via Neon serverless).
- **ORM**: Drizzle ORM for type-safe operations.
- **Schema**: Comprehensive schema supporting all business entities, including advanced order management with multiple pickup/dropoff locations and individual stop tracking.

### Core Business Logic & Features
- **Authentication**: Replit Auth integration (OpenID Connect) with PostgreSQL-backed session storage.
- **Management Modules**: Lead, Customer, Carrier, Order, Dispatch, Invoice, and Follow-up systems.
- **UI Components**: Interactive dashboards with real-time analytics, sortable/filterable data tables, modal forms for data entry, and visual status tracking.
- **Workflow Automation**: Supports a complete lead → quote → order → dispatch → invoice workflow, including auto-invoice generation and rate confirmation PDFs.
- **Internationalization**: Currency configuration system supporting multiple international currencies.
- **User Experience**: Responsive design (mobile-first), interactive animations (GSAP, party poppers, floating cards), and professional tabbed interfaces.
- **Data Validation**: Comprehensive frontend and backend validation with robust error handling.

## External Dependencies
- **@neondatabase/serverless**: PostgreSQL connectivity.
- **drizzle-orm**: ORM for database interactions.
- **@radix-ui/**: Headless UI primitives.
- **@tanstack/react-query**: Server state management.
- **express**: Web application framework.
- **passport**: Authentication middleware.
- **connect-pg-simple**: PostgreSQL session store.
- **vite**: Frontend build tool.
- **typescript**: Language superset.
- **tsx**: TypeScript execution for Node.js.
- **esbuild**: Server-side bundling.