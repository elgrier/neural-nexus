#!/bin/bash

# Configuration - Change these variables as needed
PROJECT_ID=$(gcloud config get-value project)
INSTANCE_NAME="stash-db-instance"
DATABASE_NAME="stash_db"
DB_USER="postgres"
DB_PASS="YOUR_SECURE_PASSWORD" # PLEASE CHANGE THIS
REGION="us-central1"
TIER="db-f1-micro" # Smallest tier for development/testing

echo "--- Stash Cloud SQL Initialization Script ---"
echo "Project: $PROJECT_ID"
echo "Instance: $INSTANCE_NAME"
echo "Region: $REGION"

# 1. Create the Cloud SQL Instance
echo "Step 1: Creating PostgreSQL instance (this may take a few minutes)..."
gcloud sql instances create $INSTANCE_NAME \
    --database-version=POSTGRES_15 \
    --tier=$TIER \
    --region=$REGION \
    --root-password=$DB_PASS

# 2. Create the specific database for the app
echo "Step 2: Creating database '$DATABASE_NAME'..."
gcloud sql databases create $DATABASE_NAME --instance=$INSTANCE_NAME

# 3. Ensure the default user has the correct password
echo "Step 3: Setting password for '$DB_USER' user..."
gcloud sql users set-password $DB_USER \
    --instance=$INSTANCE_NAME \
    --password=$DB_PASS

# 4. Get the IP Address for the .env file
echo "Step 4: Retrieval of Instance Connection Name and IP..."
IP_ADDR=$(gcloud sql instances describe $INSTANCE_NAME --format='value(ipAddresses.ipAddress)')
CONN_NAME=$(gcloud sql instances describe $INSTANCE_NAME --format='value(connectionName)')

echo "------------------------------------------------"
echo "Setup Complete!"
echo "Use the following details in your .env file:"
echo "DB_HOST=$IP_ADDR"
echo "DB_USER=$DB_USER"
echo "DB_PASS=$DB_PASS"
echo "DB_NAME=$DATABASE_NAME"
echo ""
echo "Note: To connect locally, you may need to authorize your IP address"
echo "using 'gcloud sql instances patch $INSTANCE_NAME --authorized-networks=YOUR_IP/32'"
echo "or use the Cloud SQL Auth Proxy."
echo "------------------------------------------------"
