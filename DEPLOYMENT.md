# Deployment Guide

## Docker Production Deployment

### Prerequisites
- Docker and Docker Compose installed
- PostgreSQL database (can be containerized)

### Quick Start

1. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

2. **Access the application:**
   - Application: http://localhost:5000
   - Database: localhost:5432

### Manual Docker Build

1. **Build the Docker image:**
   ```bash
   docker build -t freight-logistics .
   ```

2. **Run the container:**
   ```bash
   docker run -d \
     --name freight-app \
     -p 5000:5000 \
     -e DATABASE_URL=postgresql://username:password@host:5432/database \
     -e SESSION_SECRET=your-secret-key \
     -e NODE_ENV=production \
     freight-logistics
   ```

### Environment Variables

Required environment variables for production:

```env
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:5432/database_name
SESSION_SECRET=your-very-secure-session-secret-key-here
PORT=5000
```

### Health Check

The application includes a health check endpoint:
- URL: `/health`
- Method: GET
- Response: JSON with status, timestamp, and version

### Database Setup

The application will automatically:
1. Create default admin user (username: admin, password: admin)
2. Set up the database schema using Drizzle ORM
3. Initialize session storage

### Production Considerations

1. **Security:**
   - Change default admin password immediately
   - Use a strong SESSION_SECRET
   - Configure proper database credentials
   - Enable SSL/TLS in production

2. **Performance:**
   - Use connection pooling for database
   - Configure proper memory limits
   - Set up monitoring and logging

3. **Monitoring:**
   - Monitor the `/health` endpoint
   - Set up database connection monitoring
   - Monitor application logs

### Scaling

The application can be scaled horizontally by:
1. Running multiple container instances
2. Using a load balancer
3. Sharing session storage via PostgreSQL
4. Using external PostgreSQL service

### Backup Strategy

1. **Database Backup:**
   ```bash
   docker exec postgres_container pg_dump -U username database_name > backup.sql
   ```

2. **Application Logs:**
   ```bash
   docker logs freight-app > app-logs.txt
   ```

### Troubleshooting

1. **Check container logs:**
   ```bash
   docker logs freight-app
   ```

2. **Check database connection:**
   ```bash
   docker exec -it freight-app curl http://localhost:5000/health
   ```

3. **Restart services:**
   ```bash
   docker-compose restart
   ```

### Updates

To update the application:
1. Build new Docker image
2. Stop current containers
3. Start new containers with updated image
4. Database schema updates are handled automatically