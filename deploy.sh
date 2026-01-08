#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

# Configuration
SERVICE_NAME="neural-nexus"
REGION="us-central1"
CLOUD_SQL_INSTANCE="ella-demo:us-central1:stash-db-instance"

# Get the current project ID
PROJECT_ID=$(gcloud config get-value project)

if [ -z "$PROJECT_ID" ]; then
  echo "Error: No Google Cloud project selected."
  echo "Run 'gcloud config set project [YOUR_PROJECT_ID]' first."
  exit 1
fi

# Load environment variables from .env
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
else
  echo "Error: .env file not found."
  exit 1
fi

echo "=================================================="
echo "Deploying $SERVICE_NAME to Google Cloud Run"
echo "Project: $PROJECT_ID"
echo "Region:  $REGION"
echo "Cloud SQL Instance: $CLOUD_SQL_INSTANCE"
echo "=================================================="

# 1. Build the container image using Cloud Build
echo "Step 1: Building Docker image..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME .

# 2. Deploy the image to Cloud Run
echo "Step 2: Deploying to Cloud Run..."

# Determine DB_HOST for Cloud Run (Unix socket)
CLOUD_RUN_DB_HOST="/cloudsql/$CLOUD_SQL_INSTANCE"

# Deploy command
# We map local .env values to Cloud Run env vars, except DB_HOST which is overridden
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --add-cloudsql-instances $CLOUD_SQL_INSTANCE \
  --set-env-vars="NODE_ENV=production" \
  --set-env-vars="DB_HOST=$CLOUD_RUN_DB_HOST" \
  --set-env-vars="DB_USER=$DB_USER" \
  --set-env-vars="DB_PASS=$DB_PASS" \
  --set-env-vars="DB_NAME=$DB_NAME" \
  --set-env-vars="SESSION_SECRET=$SESSION_SECRET" \
  --set-env-vars="GOOGLE_GENAI_API_KEY=$GOOGLE_GENAI_API_KEY" \
  --set-env-vars="GOOGLE_CLOUD_API_KEY=$GOOGLE_CLOUD_API_KEY"

echo "=================================================="
echo "Deployment Complete!"
echo "Service URL:"
gcloud run services describe $SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)'
echo "=================================================="
