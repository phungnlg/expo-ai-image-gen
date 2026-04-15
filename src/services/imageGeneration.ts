import * as FileSystem from "expo-file-system";
import {
  StagingStyle,
  RoomType,
  GenerationProvider,
  GeneratedImage,
} from "../store/useImageStore";

// Replace with your actual API keys
const REPLICATE_API_TOKEN = "YOUR_REPLICATE_API_TOKEN";
const STABILITY_API_KEY = "YOUR_STABILITY_API_KEY";

const REPLICATE_BASE_URL = "https://api.replicate.com/v1";
const STABILITY_BASE_URL = "https://api.stability.ai/v2beta";

const STYLE_PROMPTS: Record<StagingStyle, string> = {
  modern:
    "modern contemporary interior design, clean lines, neutral palette, designer furniture, floor-to-ceiling windows, minimalist decor, warm LED lighting",
  minimalist:
    "minimalist interior design, sparse elegant furniture, white walls, natural materials, zen-like calm, negative space, clean aesthetic",
  luxury:
    "luxury high-end interior design, premium materials, marble surfaces, velvet upholstery, crystal chandelier, gold accents, opulent decor",
  scandinavian:
    "scandinavian interior design, light wood furniture, hygge atmosphere, white and pastel tones, cozy textiles, functional beauty, natural light",
  industrial:
    "industrial loft interior design, exposed brick, steel beams, concrete floors, Edison bulbs, reclaimed wood, raw textures, open concept",
  coastal:
    "coastal beach house interior design, light blue and white palette, natural textures, rattan furniture, ocean-inspired decor, airy and bright",
  "mid-century":
    "mid-century modern interior design, iconic retro furniture, organic shapes, warm wood tones, bold accent colors, geometric patterns",
  traditional:
    "traditional classic interior design, ornate moldings, rich wood furniture, elegant fabrics, symmetrical layout, warm color palette, timeless elegance",
};

const ROOM_CONTEXT: Record<RoomType, string> = {
  "living-room": "spacious living room with seating area and entertainment zone",
  bedroom: "comfortable bedroom with bed, nightstands, and soft lighting",
  kitchen: "functional kitchen with modern appliances, countertops, and cabinetry",
  bathroom: "elegant bathroom with vanity, fixtures, and tasteful accessories",
  "dining-room": "inviting dining room with table, chairs, and ambient lighting",
  office: "productive home office with desk, ergonomic chair, and organized shelving",
};

function buildPrompt(style: StagingStyle, roomType: RoomType): string {
  return `Virtual staging of an empty ${ROOM_CONTEXT[roomType]}, ${STYLE_PROMPTS[style]}, professional real estate photography, 8k, photorealistic, interior design magazine quality`;
}

async function imageUriToBase64(uri: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return base64;
}

// --- Replicate: ControlNet-based image-to-image staging ---

interface ReplicatePrediction {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed" | "canceled";
  output?: string[];
  error?: string;
  urls: { get: string };
}

async function createReplicatePrediction(
  imageBase64: string,
  prompt: string
): Promise<ReplicatePrediction> {
  const response = await fetch(`${REPLICATE_BASE_URL}/predictions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // ControlNet model for interior design image-to-image
      version:
        "435061a1b5a4c1e26740464bf786efdfa9cb3a3ac488595a2de23e143fdb0117",
      input: {
        image: `data:image/jpeg;base64,${imageBase64}`,
        prompt,
        negative_prompt:
          "people, humans, text, watermark, blurry, distorted, low quality, cartoon, anime, painting",
        num_inference_steps: 30,
        guidance_scale: 7.5,
        controlnet_conditioning_scale: 0.8,
        strength: 0.75,
        seed: Math.floor(Math.random() * 2147483647),
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Replicate API error (${response.status}): ${errorBody}`);
  }

  return response.json();
}

async function pollReplicatePrediction(
  predictionUrl: string
): Promise<string> {
  const MAX_ATTEMPTS = 60;
  const POLL_INTERVAL_MS = 2000;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const response = await fetch(predictionUrl, {
      headers: { Authorization: `Bearer ${REPLICATE_API_TOKEN}` },
    });

    if (!response.ok) {
      throw new Error(`Poll failed with status ${response.status}`);
    }

    const prediction: ReplicatePrediction = await response.json();

    if (prediction.status === "succeeded" && prediction.output?.length) {
      return prediction.output[0];
    }

    if (prediction.status === "failed") {
      throw new Error(prediction.error || "Replicate prediction failed");
    }

    if (prediction.status === "canceled") {
      throw new Error("Prediction was canceled");
    }

    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  throw new Error("Prediction timed out after 120 seconds");
}

async function generateWithReplicate(
  imageUri: string,
  style: StagingStyle,
  roomType: RoomType
): Promise<string> {
  const imageBase64 = await imageUriToBase64(imageUri);
  const prompt = buildPrompt(style, roomType);

  const prediction = await createReplicatePrediction(imageBase64, prompt);
  const resultUrl = await pollReplicatePrediction(prediction.urls.get);

  // Download result to local filesystem
  const localPath = `${FileSystem.cacheDirectory}staged_${Date.now()}.png`;
  const download = await FileSystem.downloadAsync(resultUrl, localPath);
  return download.uri;
}

// --- Stability AI: Image-to-image generation ---

async function generateWithStability(
  imageUri: string,
  style: StagingStyle,
  roomType: RoomType
): Promise<string> {
  const imageBase64 = await imageUriToBase64(imageUri);
  const prompt = buildPrompt(style, roomType);

  const formData = new FormData();
  formData.append("init_image", {
    uri: imageUri,
    type: "image/jpeg",
    name: "room.jpg",
  } as unknown as Blob);
  formData.append("text_prompts[0][text]", prompt);
  formData.append("text_prompts[0][weight]", "1");
  formData.append(
    "text_prompts[1][text]",
    "people, humans, text, watermark, blurry, distorted, low quality"
  );
  formData.append("text_prompts[1][weight]", "-1");
  formData.append("init_image_mode", "IMAGE_STRENGTH");
  formData.append("image_strength", "0.35");
  formData.append("cfg_scale", "7");
  formData.append("steps", "30");
  formData.append("samples", "1");

  const response = await fetch(
    `${STABILITY_BASE_URL}/stable-image/generate/sd3`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${STABILITY_API_KEY}`,
        Accept: "application/json",
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Stability API error (${response.status}): ${errorBody}`);
  }

  const result = await response.json();
  const outputBase64: string = result.artifacts?.[0]?.base64 ?? result.image;

  if (!outputBase64) {
    throw new Error("No image data in Stability AI response");
  }

  const localPath = `${FileSystem.cacheDirectory}staged_${Date.now()}.png`;
  await FileSystem.writeAsStringAsync(localPath, outputBase64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return localPath;
}

// --- Public API ---

export async function generateStagedImage(
  imageUri: string,
  style: StagingStyle,
  roomType: RoomType,
  provider: GenerationProvider
): Promise<GeneratedImage> {
  const prompt = buildPrompt(style, roomType);

  let resultUri: string;

  if (provider === "replicate") {
    resultUri = await generateWithReplicate(imageUri, style, roomType);
  } else {
    resultUri = await generateWithStability(imageUri, style, roomType);
  }

  const generatedImage: GeneratedImage = {
    id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    sourceUri: imageUri,
    resultUri,
    style,
    roomType,
    provider,
    createdAt: Date.now(),
    prompt,
  };

  return generatedImage;
}

export { buildPrompt, STYLE_PROMPTS, ROOM_CONTEXT };
