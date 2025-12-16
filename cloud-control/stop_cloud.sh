#!/bin/bash

PROJECT_ID="ccassignment2edutrack"
REGION="us-central1"
ZONE="us-central1-c"

echo " Stopping Cloud Run traffic..."
gcloud run services update frontend --region=$REGION --no-traffic
gcloud run services update enrollment-service --region=$REGION --no-traffic
gcloud run services update edu-frontend --region=$REGION --no-traffic || true

echo " Pausing Cloud SQL (suspending compute)..."
gcloud sql instances patch edutrack-sql-instance \
  --activation-policy=NEVER \
  --project=$PROJECT_ID --quiet

echo " Scaling GKE cluster to 0 nodes..."
gcloud container clusters resize edutrack-cluster \
  --node-pool=default-pool \
  --num-nodes=0 \
  --zone=$ZONE \
  --project=$PROJECT_ID \
  --quiet

echo " All major resources stopped. Billing is now minimal."
