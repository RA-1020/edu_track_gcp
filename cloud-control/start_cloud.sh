#!/bin/bash
set -e

PROJECT_ID="ccassignment2edutrack"
REGION="us-central1"

echo " Restarting Cloud SQL..."
gcloud sql instances patch edutrack-sql-instance \
    --project=$PROJECT_ID \
    --activation-policy=ALWAYS --quiet

echo " Scaling GKE cluster back to 1 node..."
gcloud container clusters resize edutrack-cluster \
    --node-pool=default-pool \
    --num-nodes=1 \
    --zone=us-central1-c \
    --project=$PROJECT_ID \
    --quiet


echo " Restoring Cloud Run traffic (sending all to latest)..."

gcloud run services update-traffic edu-frontend \
    --to-latest \
    --region=$REGION \
    --project=$PROJECT_ID

gcloud run services update-traffic enrollment-service \
    --to-latest \
    --region=$REGION \
    --project=$PROJECT_ID

gcloud run services update-traffic frontend \
    --to-latest \
    --region=$REGION \
    --project=$PROJECT_ID

echo " Cloud environment restarted successfully!"
