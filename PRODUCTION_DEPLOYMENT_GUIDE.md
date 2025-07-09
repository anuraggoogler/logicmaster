# Production Deployment Guide

## Overview
The Freight Logistics Management System is now production-ready with comprehensive Docker deployment support. All development artifacts have been removed, and the application is optimized for containerized deployment.

## Deployment Options

### Option 1: Docker Compose (Recommended)
```bash
# Quick start with database included
docker-compose up -d

# Production deployment with optimized build
docker-compose -f docker-compose.production.yml up -d
```

### Option 2: Manual Docker Build
```bash
# Build production image
docker build -t freight-logistics .

# Run with external database
docker run -d \
  --name freight-app \
  -p 5000:5000 \
  -e DATABASE_URL=postgresql://user:pass@host:5432/db \
  -e SESSION_SECRET=your-secret-key \
  freight-logistics
```

### Option 3: Production Build Script
```bash
# Create production build without Docker
./build-production.sh

# Start production server
./start-production.sh
```

## Environment Configuration

### Required Environment Variables
```env
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:5432/database_name
SESSION_SECRET=your-very-secure-session-secret-key-here
PORT=5000
```

### Optional Environment Variables
```env
PGHOST=localhost
PGPORT=5432
PGUSER=username
PGPASSWORD=password
PGDATABASE=database_name
```

## Key Features

### Production Optimizations
- ✅ Multi-stage Docker build for minimal image size
- ✅ Health check endpoint at `/health`
- ✅ Non-root user for security
- ✅ Production-optimized build configuration
- ✅ Removed all development dependencies and test files
- ✅ Clean codebase without Replit-specific traces

### Security Features
- ✅ Role-based access control (Admin/Broker/User)
- ✅ Session-based authentication with PostgreSQL storage
- ✅ Secure password hashing with salt
- ✅ Input validation and sanitization
- ✅ CSRF protection via session management

### Application Features
- ✅ Complete freight brokerage workflow
- ✅ Lead → Quote → Order → Dispatch → Invoice pipeline
- ✅ Multiple pickup/dropoff locations per order
- ✅ Real-time analytics dashboard
- ✅ Mobile-responsive design
- ✅ Interactive route editing and tracking

## Database Schema
The application automatically creates the following tables:
- `users` - System users with role-based access
- `sessions` - Session storage
- `leads` - Prospect management
- `customers` - Customer accounts
- `carriers` - Transportation providers
- `orders` - Freight orders with multiple stops
- `order_stops` - Pickup/delivery locations
- `dispatches` - Load assignments
- `quotes` - Price quotations
- `invoices` - Billing records
- `follow_ups` - Communication tasks
- `notifications` - System alerts

## Default User Account
- **Username**: admin
- **Password**: admin
- **Role**: admin

⚠️ **Important**: Change the default password immediately after deployment!

## API Endpoints

### Health Check
- `GET /health` - Container health status

### Authentication
- `POST /api/login` - User authentication
- `POST /api/logout` - User logout
- `GET /api/user` - Current user info

### Business Operations
- `/api/leads` - Lead management
- `/api/customers` - Customer management
- `/api/carriers` - Carrier management
- `/api/orders` - Order management
- `/api/order-stops` - Stop management
- `/api/dispatches` - Dispatch management
- `/api/quotes` - Quote management
- `/api/invoices` - Invoice management
- `/api/follow-ups` - Follow-up management

### System Management
- `/api/users` - User management (Admin only)
- `/api/dashboard/stats` - Analytics data

## Monitoring and Maintenance

### Health Monitoring
```bash
# Check application health
curl http://localhost:5000/health

# Check container logs
docker logs freight-app

# Check database connection
docker exec -it freight-app curl http://localhost:5000/health
```

### Backup Strategy
```bash
# Database backup
docker exec postgres_container pg_dump -U username database_name > backup.sql

# Application logs
docker logs freight-app > app-logs.txt
```

### Updates
1. Build new Docker image
2. Stop current containers
3. Start new containers
4. Database migrations handled automatically

## Performance Considerations

### Recommended Resources
- **CPU**: 2+ cores
- **Memory**: 4GB+ RAM
- **Storage**: 20GB+ SSD
- **Network**: 100Mbps+

### Scaling Options
- Horizontal scaling with multiple containers
- Load balancer for high availability
- External PostgreSQL service
- Redis for session storage (optional)

## Security Checklist

- [ ] Change default admin password
- [ ] Configure strong SESSION_SECRET
- [ ] Use HTTPS in production
- [ ] Configure firewall rules
- [ ] Enable database SSL
- [ ] Set up monitoring and alerting
- [ ] Regular security updates
- [ ] Backup and recovery plan

## Troubleshooting

### Common Issues
1. **Database connection failed**: Check DATABASE_URL and database accessibility
2. **Health check failing**: Verify application is running on correct port
3. **Session issues**: Check SESSION_SECRET configuration
4. **Permission errors**: Ensure non-root user has proper permissions

### Debug Commands
```bash
# Check container status
docker ps

# View application logs
docker logs freight-app

# Connect to database
docker exec -it postgres_container psql -U username -d database_name

# Test API endpoints
curl -X GET http://localhost:5000/api/dashboard/stats
```

## Support

For deployment issues or questions:
1. Check container logs first
2. Verify environment variables
3. Test database connectivity
4. Review health check endpoint
5. Consult API documentation

This deployment guide covers all aspects of production deployment for the Freight Logistics Management System.