#!/bin/bash

# ============================================
# WhatsApp SaaS Platform - Coolify Deployment
# ============================================

set -e

echo "🚀 Starting deployment..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check environment variables
echo -e "${YELLOW}Checking environment variables...${NC}"

if [ -z "$JWT_SECRET" ]; then
    echo "❌ JWT_SECRET is required"
    exit 1
fi

if [ -z "$EVOLUTION_API_URL" ]; then
    echo "❌ EVOLUTION_API_URL is required"
    exit 1
fi

if [ -z "$EVOLUTION_API_KEY" ]; then
    echo "❌ EVOLUTION_API_KEY is required"
    exit 1
fi

if [ -z "$WEBHOOK_BASE_URL" ]; then
    echo "❌ WEBHOOK_BASE_URL is required (must be public URL)"
    exit 1
fi

echo -e "${GREEN}✓ All required environment variables are set${NC}"

# Build and start containers
echo -e "${YELLOW}Building Docker containers...${NC}"
docker-compose -f docker-compose.yml up -d --build

echo -e "${GREEN}✓ Deployment complete!${NC}"
echo ""
echo "📝 Next steps:"
echo "1. Access the application at: http://localhost:8080"
echo "2. Set up your webhook URL in Evolution API dashboard"
echo "3. Create an admin user and start testing"
