#!/bin/bash
echo "Starting frontend-only development server..."
echo "This will run the React app on http://localhost:3000"
echo "Note: Backend API calls will fail unless you're running a separate backend server"
echo ""

cd client && npx vite --host 0.0.0.0 --port 3000 --open