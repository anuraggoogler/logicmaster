# Freight Logistics Management System

A comprehensive freight brokerage operations platform built with React, Express.js, and PostgreSQL. The application provides complete management capabilities for freight operations including lead management, customer relationships, carrier networks, order processing, dispatch operations, and financial tracking.

## Features

- **Lead Management**: Capture and qualify potential customers
- **Customer Management**: Maintain customer relationships and contracts
- **Carrier Network**: Manage carrier partnerships and qualifications
- **Order Processing**: Handle freight orders from quote to delivery
- **Dispatch Operations**: Assign loads to carriers and track progress
- **Invoice Management**: Generate and track customer and carrier invoices
- **Follow-up System**: Task management for ongoing customer communication
- **Role-Based Access Control**: Admin, Broker, and User roles with appropriate permissions
- **Analytics Dashboard**: Real-time performance metrics and insights

## Technology Stack

### Frontend
- React 18 with TypeScript
- Shadcn/ui components built on Radix UI primitives
- Tailwind CSS with custom design system
- TanStack Query for server state management
- Wouter for client-side routing
- Vite for development and production builds

### Backend
- Node.js with Express.js framework
- TypeScript with ES modules
- RESTful API design with session-based authentication
- Role-based access control middleware

### Database
- PostgreSQL with type-safe database operations
- Drizzle ORM for schema management
- Comprehensive schema covering all business entities

## Prerequisites

- Node.js 20 or higher
- PostgreSQL 16 or higher
- Docker (optional, for containerized deployment)

## Installation

### Development Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd freight-logistics
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials and session secret.

4. Set up the database:
   ```bash
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

### Docker Deployment

1. Build and run with Docker Compose:
   ```bash
   docker-compose up -d
   ```

2. The application will be available at `http://localhost:5000`

## Default User Accounts

The system comes with a default admin account:
- **Username**: admin
- **Password**: admin

You can create additional users through the User Management interface.

## User Roles

- **Admin**: Full system access including user management
- **Broker**: Can create, update, and delete all business records
- **User**: Read-only access to all data

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current user

### Core Operations
- `/api/leads` - Lead management
- `/api/customers` - Customer management
- `/api/carriers` - Carrier management
- `/api/orders` - Order management
- `/api/quotes` - Quote management
- `/api/dispatches` - Dispatch management
- `/api/invoices` - Invoice management
- `/api/follow-ups` - Follow-up management

### System
- `/api/users` - User management (Admin only)
- `/api/dashboard/stats` - Dashboard analytics
- `/api/settings` - Application settings

## Database Schema

The application uses a comprehensive database schema with the following main entities:

- **Users**: System users with role-based access
- **Leads**: Potential customer prospects
- **Customers**: Active customer accounts
- **Carriers**: Transportation providers
- **Orders**: Freight shipment orders
- **Order Stops**: Multiple pickup/delivery locations
- **Dispatches**: Load assignments to carriers
- **Quotes**: Price quotations for prospects
- **Invoices**: Billing records
- **Follow-ups**: Customer communication tasks

## Development

### Running Tests
```bash
npm test
```

### Type Checking
```bash
npm run check
```

### Database Operations
```bash
# Push schema changes to database
npm run db:push

# Generate migration files
npm run db:generate
```

## Production Deployment

### Environment Variables

Set the following environment variables for production:

```env
NODE_ENV=production
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
SESSION_SECRET=your-very-secure-session-secret-key-here
PORT=5000
```

### Build and Start

```bash
# Build the application
npm run build

# Start in production mode
npm start
```

## Contributing

1. Follow the existing code style and patterns
2. Ensure all tests pass before submitting changes
3. Update documentation as needed
4. Use TypeScript for all new code

## License

MIT License - see LICENSE file for details