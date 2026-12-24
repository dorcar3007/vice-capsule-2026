/** Editor-only Window typings for the classic scripts. The page never loads this file. */

interface CapsuleArtMotion {
  FADE_MS: number;
  HOLD_MS: number;
  DRIFT_X_PCT: number;
  DRIFT_Y_PCT: number;
  ZOOM: number;
  DRIFT_IN_REDUCED_MOTION: boolean;
}

interface CapsuleGateArt extends CapsuleArtMotion {
  SIZE: number;
  LIFT_PX: number;
  HEADROOM_PCT: number;
  PANEL_OVERLAP_PCT: number;
  MIN_SCALE: number;
  MAX_SCALE: number;
}

interface CapsuleConfig {
  SCRIPT_URL: string;
  BG_PORTRAIT: string;
  BG_LANDSCAPE: string;
  SILHOUETTE: string;
  HUD_LABEL: string;
  MAX_VIDEO_MB: number;
  MAX_TAGS: number;
  MAX_FILES: number;
  MAX_VIDEOS: number;
  MAX_BATCH_BYTES: number;
  MAX_RECORD_MS: number;
  MAX_IMAGE_DIM: number;
  IMAGE_QUALITY: number;
  VERIFY_TIMEOUT_MS: number;
  STATUS_TIMEOUT_MS: number;
  UPLOAD_TIMEOUT_IMAGE_MS: number;
  UPLOAD_TIMEOUT_VIDEO_MS: number;
  GATE_ART: CapsuleGateArt;
  LOADING_ART: CapsuleArtMotion;
}

interface PlatoonMember {
  id: string;
  name: string;
  aliases: string[];
  photo: string;
  avatar: string;
  face?: { x: number; y: number; zoom: number };
  hair?: number;
}

interface Window {
  CAPSULE_CONFIG: CapsuleConfig;
  PLATOON_ROSTER: PlatoonMember[];
  MESSAGE_PROMPTS: string[];
  LOADING_PHRASES: string[];
  PASSED_CLOSERS: string[];
}
