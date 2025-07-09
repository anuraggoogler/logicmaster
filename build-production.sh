#!/bin/bash

# Production build script for freight logistics platform
echo "🚀 Starting production build process..."

# Clean existing build artifacts
echo "🧹 Cleaning previous build artifacts..."
rm -rf dist
rm -rf node_modules/@replit

# Create production package.json without Replit dependencies
echo "📦 Creating production package.json..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
delete pkg.dependencies['@replit/vite-plugin-runtime-error-modal'];
delete pkg.dependencies['@replit/vite-plugin-cartographer'];
fs.writeFileSync('package.prod.json', JSON.stringify(pkg, null, 2));
"

# Create production vite config
echo "⚙️ Creating production vite config..."
cat > vite.prod.config.ts << 'EOF'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client", "src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  root: path.resolve(__dirname, "client"),
  build: {
    outDir: path.resolve(__dirname, "dist/public"),
    emptyOutDir: true,
  },
});
EOF

# Build frontend with production config
echo "🏗️ Building frontend..."
npx vite build --config vite.prod.config.ts

# Build backend
echo "🏗️ Building backend..."
npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist/server --outfile=dist/server/index.js

# Copy shared directory
echo "📁 Copying shared directory..."
cp -r shared dist/

# Create production start script
echo "📄 Creating production start script..."
cat > start-production.sh << 'EOF'
#!/bin/bash
export NODE_ENV=production
export PORT=5000
node dist/server/index.js
EOF

chmod +x start-production.sh

echo "✅ Production build completed successfully!"
echo "📋 Next steps:"
echo "   1. Set environment variables (DATABASE_URL, SESSION_SECRET)"
echo "   2. Run: ./start-production.sh"
echo "   3. Or use Docker: docker build -f production.Dockerfile -t freight-logistics ."