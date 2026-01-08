#!/bin/bash

# Exit immediately if a command exits with a non-zero status
set -e

# Configuration
SERVICE_NAME="stash-app"
REGION="us-central1"

# Get the current project ID
PROJECT_ID=$(gcloud config get-value project)

if [ -z "$PROJECT_ID" ]; then
  echo "Error: No Google Cloud project selected."
  echo "Run 'gcloud config set project [YOUR_PROJECT_ID]' first."
  exit 1
fi

echo "=================================================="
echo "Deploying $SERVICE_NAME to Google Cloud Run"
echo "Project: $PROJECT_ID"
echo "Region:  $REGION"
echo "=================================================="

# 1. Build the container image using Cloud Build
echo "Step 1: Building Docker image..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME .

# 2. Deploy the image to Cloud Run
echo "Step 2: Deploying to Cloud Run..."
# Note: We are setting NODE_ENV=production. 
# You will likely need to set other environment variables (DB_HOST, DB_PASS, GOOGLE_GENAI_API_KEY, etc.)
# via the Cloud Console or by appending --set-env-vars to this command.
# SECURITY WARNING: DO NOT COMMIT SECRETS TO GIT.
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --add-cloudsql-instances ella-demo:us-central1:stash-db-instance \
  --set-env-vars="NODE_ENV=production,DB_HOST=/cloudsql/ella-demo:us-central1:stash-db-instance,DB_USER=postgres,DB_NAME=stash_db"
  # Add these via Cloud Console or Secret Manager:
  # DB_PASS, SESSION_SECRET, GOOGLE_GENAI_API_KEY

echo "=================================================="
echo "Deployment Complete!"
echo "Service URL:"
gcloud run services describe $SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)'
echo "=================================================="
