# Vertex AI Model Not Found - Troubleshooting

## Current Issue
Getting 404 error: `Publisher Model ... was not found or your project does not have access to it`

## Possible Causes

1. **Generative AI API not enabled** - Vertex AI API and Generative AI API are separate
2. **Model name incorrect** - Model names may have changed
3. **Region not supported** - Some models may not be available in all regions
4. **Project needs additional setup** - May need to enable Generative AI features

## Solutions to Try

### Solution 1: Enable Generative AI API

1. Go to Google Cloud Console
2. APIs & Services → Library
3. Search for "Generative Language API"
4. Click "Enable"
5. Also search for "Vertex AI API" and ensure it's enabled

### Solution 2: Try Different Model Names

The code currently tries: `gemini-1.5-flash-002`

Other options to try:
- `gemini-1.5-pro-002`
- `gemini-2.0-flash-exp` (if available)
- `gemini-pro` (older, may still work)

### Solution 3: Check Region Support

Some models may only be available in specific regions:
- `us-central1` (current)
- `us-east1`
- `us-west1`
- `europe-west1`

### Solution 4: Use Vertex AI Studio to Verify

1. Go to Vertex AI Studio in Google Cloud Console
2. Try using a model there
3. Check what model names work
4. Use the same model name in code

### Solution 5: Check Project Billing

Free tier projects may have limited model access. Check:
- Billing is enabled
- Project has credits available
- No restrictions on Generative AI

## Quick Test

Try this in Vertex AI Studio:
1. Go to Vertex AI Studio → Chat
2. Try sending a message
3. Check what model it uses
4. Use that exact model name in code

## Alternative: Use Fallback Mode

If Vertex AI continues to have issues, the system will automatically use fallback mode:
- Ratings still stream to Confluent ✅
- Consumer still processes messages ✅
- Scores still calculate (without AI insights) ✅
- System continues to work ✅

The AI processing is a bonus feature - the core pipeline (Confluent streaming) is working perfectly!


