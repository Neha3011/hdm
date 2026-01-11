#!/bin/bash

# HBase Setup and Test Data Generation Script
# ============================================

set -e

echo "🚀 HBase Desktop Manager - Setup Script"
echo "========================================"
echo ""

# Check for Docker
if command -v docker &> /dev/null; then
    echo "✅ Docker found"
    USE_DOCKER=true
else
    echo "⚠️  Docker not found, will try native HBase"
    USE_DOCKER=false
fi

# Option 1: Docker Setup (Recommended)
if [ "$USE_DOCKER" = true ]; then
    echo ""
    echo "🐳 Setting up HBase with Docker..."
    
    # Check if container already exists
    if docker ps -a --format '{{.Names}}' | grep -q '^hbase$'; then
        echo "   Container 'hbase' already exists"
        
        if docker ps --format '{{.Names}}' | grep -q '^hbase$'; then
            echo "   ✅ HBase is already running"
        else
            echo "   Starting existing container..."
            docker start hbase
            echo "   ✅ HBase started"
        fi
    else
        echo "   Pulling and starting HBase container..."
        docker run -d --name hbase \
            -p 2181:2181 \
            -p 9090:9090 \
            -p 9095:9095 \
            -p 16000:16000 \
            -p 16010:16010 \
            -p 16020:16020 \
            -p 16030:16030 \
            dajobe/hbase
        
        echo "   ⏳ Waiting for HBase to start (30 seconds)..."
        sleep 30
        echo "   ✅ HBase container started"
    fi
    
    echo ""
    echo "📊 HBase Web UI: http://localhost:16010"
    echo "🔌 Thrift Port: 9090"
    echo ""
fi

echo "Done! Now run the data generation script:"
echo "  node scripts/generate-data.js"
echo ""
