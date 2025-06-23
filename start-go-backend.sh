#!/bin/bash

# Start the Go backend server
echo "Starting Go backend server..."
cd go-backend

# Install Go dependencies if needed
echo "Installing Go dependencies..."
go mod tidy

# Run the Go server
echo "Starting server on port 8080..."
go run main.go