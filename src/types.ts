export type PhaseId = 1 | 2 | 3 | 4 | 5;

export type MainView = 'workspace' | 'deliverables' | 'recipe' | 'pdf_report';

export type GenerationMode = 'local_demo' | 'live_ai';

export type PostFormat = 'Slika (4:5)' | 'Karusel (4 slajda)' | 'Story niz (3 kadra)' | 'Reel koncept';

export interface UploadedAsset {
  id: string;
  name: string;
  role: 'product' | 'logo' | 'reference';
  mimeType: string;
  dataUrl: string;
}

export interface BrandBrief {
  presetId: 'didaboza' | 'gymbeam' | 'custom';
  brandName: string;
  instagramHandle: string;
  websiteUrl: string;
  referenceUrls: string[];
  productsToPromote: string;
  targetAudience: string;
  campaignGoals: string;
  inspirationNotes: string;
  language: 'hr' | 'en';
  selectionRationale: string;
  uploadedAssets: UploadedAsset[];
}

export interface ColorSwatch {
  name: string;
  hex: string;
  usage: string;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface BrandAnalysis {
  brandSummary: string;
  toneOfVoice: string;
  audienceProfile: string;
  coreThemes: string[];
  visualStyle: string;
  colorPalette: ColorSwatch[];
  productAndPeopleGuidance: string;
  verifiedFacts: string[];
  assumptions: string[];
  unavailableSources: string[];
  keySources: SourceLink[];
  promptUsed: string;
  modelUsed?: string;
  generatedAt: string;
  sourceMode?: GenerationMode;
}

export interface PlannedPost {
  postNumber: 1 | 2 | 3;
  title: string;
  goal: string;
  format: PostFormat;
  concept: string;
  brandFitRationale: string;
  visualPrompt: string;
  slideCount: number;
}

export interface ContentPlan {
  strategySummary: string;
  posts: PlannedPost[];
  promptUsed: string;
  modelUsed?: string;
  generatedAt: string;
  sourceMode?: GenerationMode;
}

export interface SlideSpec {
  slideNumber: number;
  aspectRatio: '3:4' | '1:1' | '9:16';
  kicker: string;
  headline: string;
  subheadline: string;
  ctaBadge: string;
  imageUrl?: string;
  bgHex: string;
  accentHex: string;
  textHex: string;
  layoutVariant: 'editorial-bottom' | 'split-top' | 'minimal-center' | 'story-frame';
  visualPrompt: string;
}

export interface FinishedPost {
  postNumber: 1 | 2 | 3;
  title: string;
  format: PostFormat;
  goal: string;
  rationale: string;
  hook: string;
  caption: string;
  cta: string;
  hashtags: string[];
  altText: string;
  slides: SlideSpec[];
  humanNotes: string;
}

export interface RefinementLog {
  id: string;
  postNumber: 1 | 2 | 3;
  instruction: string;
  beforeSnippet: string;
  afterSnippet: string;
  timestamp: string;
}

export interface QualityCheckState {
  brandConsistency: boolean;
  verifiedFactsOnly: boolean;
  visualLegibility: boolean;
  repeatablePromptsReady: boolean;
}

export interface RecipeRunState {
  generationMode: GenerationMode;
  activePhase: PhaseId;
  completedPhases: PhaseId[];
  brief: BrandBrief;
  analysis: BrandAnalysis | null;
  plan: ContentPlan | null;
  finishedPosts: FinishedPost[];
  refinementLogs: RefinementLog[];
  qualityChecks: QualityCheckState;
  modelUsed?: string;
  activeWorkMinutes: number;
  generationWaitSeconds: number;
  lastSavedAt: string;
}
