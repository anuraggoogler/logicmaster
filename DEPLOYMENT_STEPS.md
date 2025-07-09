# Deployment Steps - Freight Logistics Platform

## Prerequisites
- Docker and Docker Compose installed
- PostgreSQL database (or use included Docker setup)
- Domain name (optional, for production)

## Step 1: Download/Clone Code
```bash
# If from repository
git clone <your-repo-url>
cd freight-logistics

# Or download and extract the project files
```

## Step 2: Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
nano .env
```

Required environment variables:
```env
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:5432/database_name
SESSION_SECRET=your-very-secure-session-secret-key-here
PORT=5000
```

## Step 3: Deploy with Docker Compose (Easiest)
```bash
# Option A: Development with included database
docker-compose up -d

# Option B: Production optimized
docker-compose -f docker-compose.production.yml up -d
```

## Step 4: Manual Docker Build (Advanced)
```bash
# Build the image
docker build -t freight-logistics .

# Run with external database
docker run -d \
  --name freight-app \
  -p 5000:5000 \
  -e DATABASE_URL=postgresql://user:pass@host:5432/db \
  -e SESSION_SECRET=your-secret-key \
  freight-logistics
```

## Step 5: Cloud Platform Deployment

### AWS (using ECS/Fargate)
```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker build -t freight-logistics .
docker tag freight-logistics:latest <account>.dkr.ecr.us-east-1.amazonaws.com/freight-logistics:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/freight-logistics:latest

# Deploy using ECS task definition with environment variables
```

### Google Cloud Platform (Cloud Run)
```bash
# Build and deploy
gcloud builds submit --tag gcr.io/PROJECT-ID/freight-logistics
gcloud run deploy --image gcr.io/PROJECT-ID/freight-logistics --platform managed
```

### Azure (Container Instances)
```bash
# Build and push to ACR
az acr build --registry myregistry --image freight-logistics .
az container create --resource-group myResourceGroup --name freight-app --image myregistry.azurecr.io/freight-logistics:latest
```

### DigitalOcean (App Platform)
```bash
# Create app.yaml
spec:
  name: freight-logistics
  services:
  - name: web
    source_dir: /
    github:
      repo: your-repo
      branch: main
    run_command: npm start
    environment_slug: node-js
    instance_count: 1
    instance_size_slug: basic-xxs
    envs:
    - key: DATABASE_URL
      value: postgresql://user:pass@host:5432/db
    - key: SESSION_SECRET
      value: your-secret-key

# Deploy
doctl apps create --spec app.yaml
```

### Heroku
```bash
# Login and create app
heroku login
heroku create freight-logistics-app

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set SESSION_SECRET=your-secret-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main
```

### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

## Step 6: Database Setup
The application automatically:
- Creates database schema
- Sets up default admin user (admin/admin)
- Initializes session storage

## Step 7: Post-Deployment
1. **Access the application**: `http://your-domain:5000`
2. **Login**: username `admin`, password `admin`
3. **Change default password immediately**
4. **Create users with appropriate roles**

## Step 8: SSL/Domain Setup (Production)
```bash
# Using nginx proxy
server {
    listen 80;
    server_name your-domain.com;
    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# Using Cloudflare or similar for SSL
```

## Step 9: Monitoring Setup
```bash
# Health check endpoint
curl http://your-domain:5000/health

# Container monitoring
docker logs freight-app

# Database monitoring
docker exec -it postgres_container psql -U username -d database_name
```

## Quick Commands Reference

### Development
```bash
npm install
npm run dev              # Development server
npm run build           # Production build
npm start              # Production server
```

### Docker
```bash
docker-compose up -d              # Start services
docker-compose down               # Stop services
docker-compose logs freight-app   # View logs
docker-compose restart            # Restart services
```

### Database
```bash
npm run db:push                   # Push schema changes
docker exec postgres_container pg_dump -U user db > backup.sql
```

## Troubleshooting

**Issue**: Database connection failed
**Solution**: Check DATABASE_URL format and database accessibility

**Issue**: Health check failing
**Solution**: Verify port 5000 is accessible and application is running

**Issue**: Session issues
**Solution**: Check SESSION_SECRET is set and PostgreSQL session table exists

**Issue**: Permission errors
**Solution**: Ensure Docker user has proper permissions and volumes are mounted correctly

## Support
- Health endpoint: `/health`
- API documentation: Check `/api/*` endpoints
- Default credentials: admin/admin
- Database schema: Auto-generated by Drizzle ORM