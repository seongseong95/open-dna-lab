#!/usr/bin/env bash
set -euo pipefail
: "${GCP_PROJECT_ID:?Set GCP_PROJECT_ID}"
: "${ALPHA_GENOME_API_KEY:?Set ALPHA_GENOME_API_KEY}"
: "${OPEN_DNA_LAB_WORKER_TOKEN:?Set OPEN_DNA_LAB_WORKER_TOKEN}"
REGION="${GCP_REGION:-asia-northeast3}"
SERVICE="${CLOUD_RUN_SERVICE:-open-dna-lab-alphagenome}"
IMAGE="${REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/open-dna-lab/${SERVICE}:latest"

gcloud services enable run.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com --project "${GCP_PROJECT_ID}"
gcloud artifacts repositories describe open-dna-lab --location "${REGION}" --project "${GCP_PROJECT_ID}" >/dev/null 2>&1 || \
  gcloud artifacts repositories create open-dna-lab --repository-format=docker --location "${REGION}" --project "${GCP_PROJECT_ID}"
printf '%s' "${ALPHA_GENOME_API_KEY}" | gcloud secrets create alpha-genome-api-key --data-file=- --replication-policy=automatic --project "${GCP_PROJECT_ID}" 2>/dev/null || \
  printf '%s' "${ALPHA_GENOME_API_KEY}" | gcloud secrets versions add alpha-genome-api-key --data-file=- --project "${GCP_PROJECT_ID}"
printf '%s' "${OPEN_DNA_LAB_WORKER_TOKEN}" | gcloud secrets create open-dna-lab-worker-token --data-file=- --replication-policy=automatic --project "${GCP_PROJECT_ID}" 2>/dev/null || \
  printf '%s' "${OPEN_DNA_LAB_WORKER_TOKEN}" | gcloud secrets versions add open-dna-lab-worker-token --data-file=- --project "${GCP_PROJECT_ID}"
gcloud builds submit cloudrun/alphagenome-worker --tag "${IMAGE}" --project "${GCP_PROJECT_ID}"
gcloud run deploy "${SERVICE}" --image "${IMAGE}" --region "${REGION}" --project "${GCP_PROJECT_ID}" \
  --platform managed --allow-unauthenticated --port 8080 --memory 4Gi --cpu 2 --timeout 300 \
  --set-secrets "ALPHA_GENOME_API_KEY=alpha-genome-api-key:latest,OPEN_DNA_LAB_WORKER_TOKEN=open-dna-lab-worker-token:latest"
URL="$(gcloud run services describe "${SERVICE}" --region "${REGION}" --project "${GCP_PROJECT_ID}" --format='value(status.url)')"
echo "Cloud Run URL: ${URL}"
echo "Set Vercel env ALPHAGENOME_WORKER_URL=${URL}"
echo "Set Vercel env OPEN_DNA_LAB_WORKER_TOKEN to the same generated private token, then redeploy."
