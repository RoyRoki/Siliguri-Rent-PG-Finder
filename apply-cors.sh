#!/bin/bash

echo "🔧 Applying CORS configuration to Firebase Storage..."

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Google Cloud CLI not found. Please install it first:"
    echo "   https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Check if authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
    echo "🔐 Please authenticate with Google Cloud first:"
    echo "   gcloud auth login"
    exit 1
fi

# Set project
echo "📋 Setting project to brokerinsiliguri..."
gcloud config set project brokerinsiliguri

# Apply CORS configuration
echo "🚀 Applying CORS configuration..."
if gsutil cors set cors.json gs://brokerinsiliguri.appspot.com; then
    echo "✅ CORS configuration applied successfully!"
    echo "🔄 Please wait 2-3 minutes for changes to propagate"
    echo "🧪 Test your uploads now"
else
    echo "❌ Failed to apply CORS configuration"
    echo "💡 Try the manual method in FIX_CORS_NOW.md"
fi
