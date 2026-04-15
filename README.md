# Expo AI Image Generation - Virtual Staging

A proof-of-concept Expo/React Native app demonstrating AI-powered virtual staging for real estate. Upload an empty room photo, choose a design style, and generate photorealistic staged images using Replicate or Stability AI.

## Features

- Room photo capture (camera) or gallery selection
- 8 staging styles: Modern, Minimalist, Luxury, Scandinavian, Industrial, Coastal, Mid-Century, Traditional
- 6 room types: Living Room, Bedroom, Kitchen, Bathroom, Dining Room, Office
- Dual AI provider support (Replicate ControlNet + Stability AI SD3)
- Image-to-image generation with structure-preserving prompts
- Share and save generated images
- Credits system for usage tracking
- Dark theme UI with haptic feedback

## Tech Stack

- **Expo SDK 52** with Expo Router for file-based navigation
- **TypeScript** for type safety
- **Zustand** for state management (image state, credits, generation status)
- **Replicate API** - ControlNet model for structure-preserving image-to-image staging
- **Stability AI API** - Stable Diffusion 3 for high-detail rendering
- **expo-image-picker** for camera/gallery input
- **expo-file-system** for base64 encoding and local caching
- **expo-sharing** and **expo-media-library** for share/download

## Setup

```bash
npm install
npx expo start
```

Add your API keys in `src/services/imageGeneration.ts`:

```typescript
const REPLICATE_API_TOKEN = "YOUR_REPLICATE_API_TOKEN";
const STABILITY_API_KEY = "YOUR_STABILITY_API_KEY";
```

## Architecture

```
src/
  store/
    useImageStore.ts      # Zustand store: images, styles, credits, generation state
  services/
    imageGeneration.ts    # Replicate + Stability AI integration, prompt builder
  screens/
    HomeScreen.tsx        # Upload room photo (camera/gallery)
    StyleSelectionScreen  # Pick room type, staging style, AI provider
    ResultScreen.tsx      # View original vs staged, share/download
  components/
    CreditsBadge.tsx      # Credits remaining indicator
```

## How It Works

1. User uploads an empty room photo
2. Selects room type and desired staging style
3. Chooses AI provider (Replicate or Stability AI)
4. App sends the image with a carefully crafted prompt to the selected API
5. The AI generates a photorealistic staged version preserving the room structure
6. User can share, save, or try different styles

## API Integration

### Replicate
Uses a ControlNet-based model for image-to-image generation. The source image is sent as base64, and the model preserves the room layout while adding furniture and decor matching the selected style. Polling-based prediction status tracking with timeout handling.

### Stability AI
Uses the SD3 image-to-image endpoint. Source image is sent via multipart form data with positive and negative text prompts. Returns base64-encoded result saved to local filesystem cache.
