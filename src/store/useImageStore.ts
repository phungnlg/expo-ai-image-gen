import { create } from "zustand";

export type StagingStyle =
  | "modern"
  | "minimalist"
  | "luxury"
  | "scandinavian"
  | "industrial"
  | "coastal"
  | "mid-century"
  | "traditional";

export type RoomType =
  | "living-room"
  | "bedroom"
  | "kitchen"
  | "bathroom"
  | "dining-room"
  | "office";

export type GenerationProvider = "replicate" | "stability";

export type GenerationStatus =
  | "idle"
  | "uploading"
  | "generating"
  | "completed"
  | "error";

export interface GeneratedImage {
  id: string;
  sourceUri: string;
  resultUri: string;
  style: StagingStyle;
  roomType: RoomType;
  provider: GenerationProvider;
  createdAt: number;
  prompt: string;
}

export interface ImageState {
  sourceImageUri: string | null;
  selectedStyle: StagingStyle | null;
  selectedRoomType: RoomType | null;
  selectedProvider: GenerationProvider;
  generationStatus: GenerationStatus;
  generatedImages: GeneratedImage[];
  currentResult: GeneratedImage | null;
  credits: number;
  errorMessage: string | null;

  setSourceImage: (uri: string) => void;
  clearSourceImage: () => void;
  setStyle: (style: StagingStyle) => void;
  setRoomType: (roomType: RoomType) => void;
  setProvider: (provider: GenerationProvider) => void;
  setGenerationStatus: (status: GenerationStatus) => void;
  setCurrentResult: (image: GeneratedImage) => void;
  addGeneratedImage: (image: GeneratedImage) => void;
  deductCredit: () => boolean;
  setError: (message: string | null) => void;
  reset: () => void;
}

const INITIAL_CREDITS = 10;

export const useImageStore = create<ImageState>((set, get) => ({
  sourceImageUri: null,
  selectedStyle: null,
  selectedRoomType: null,
  selectedProvider: "replicate",
  generationStatus: "idle",
  generatedImages: [],
  currentResult: null,
  credits: INITIAL_CREDITS,
  errorMessage: null,

  setSourceImage: (uri) => set({ sourceImageUri: uri, errorMessage: null }),

  clearSourceImage: () => set({ sourceImageUri: null }),

  setStyle: (style) => set({ selectedStyle: style }),

  setRoomType: (roomType) => set({ selectedRoomType: roomType }),

  setProvider: (provider) => set({ selectedProvider: provider }),

  setGenerationStatus: (status) => set({ generationStatus: status }),

  setCurrentResult: (image) => set({ currentResult: image }),

  addGeneratedImage: (image) =>
    set((state) => ({
      generatedImages: [image, ...state.generatedImages],
    })),

  deductCredit: () => {
    const { credits } = get();
    if (credits <= 0) {
      set({ errorMessage: "No credits remaining. Please purchase more." });
      return false;
    }
    set({ credits: credits - 1 });
    return true;
  },

  setError: (message) =>
    set({ errorMessage: message, generationStatus: "error" }),

  reset: () =>
    set({
      sourceImageUri: null,
      selectedStyle: null,
      selectedRoomType: null,
      generationStatus: "idle",
      currentResult: null,
      errorMessage: null,
    }),
}));
