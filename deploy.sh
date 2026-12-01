#!/bin/bash

# --- Configuration ---
# Yeh script sirf ILC project ke liye hai
PROJECT_ROOT="/root/complaint_system/Complain System/frontend"
LIVE_DIR="/var/www/ilc-frontend"

echo "Starting deployment for ILC Complaint System..."

# 1. Frontend folder mein jana
cd "$PROJECT_ROOT" || { echo "Error: Project folder not found"; exit 1; }

# 2. Nayi build banana
echo "Building React application..."
npm run build

# 3. Build verify karna
if [ -d "dist" ]; then
    echo "Build successful! Updating live files..."
    
    # 4. Sirf ILC live folder ki purani files saaf karna (No overlap with other projects)
    rm -rf "$LIVE_DIR"/*
    
    # 5. Nayi files copy karna
    cp -r dist/* "$LIVE_DIR"/
    
    echo "Deployment Complete! Your changes are live."
else
    echo "Error: Build failed. Files not updated."
    exit 1
fi