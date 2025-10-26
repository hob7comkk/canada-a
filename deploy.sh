#!/bin/bash

# Production Deployment Script for Hostinger
echo "🚀 Starting production deployment..."

# Set production environment
export NODE_ENV=production

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install --production

# Copy production environment file
echo "🔧 Setting up environment..."
cp production.env .env

# Build frontend
echo "🏗️ Building frontend..."
cd ..
npm install
npm run build

# Copy built files to backend public directory
echo "📁 Copying built files..."
mkdir -p backend/public
cp -r dist/* backend/public/

# Create production package.json
echo "📄 Creating production package.json..."
cp backend/package.production.json backend/package.json

echo "✅ Deployment preparation complete!"
echo "📋 Next steps:"
echo "1. Upload the entire project to Hostinger"
echo "2. Set up Node.js environment on Hostinger"
echo "3. Configure environment variables in Hostinger panel"
echo "4. Start the application with: npm start"
