import sharp from "sharp";
import { BackgroundPool } from "./background-pool.js";
import { secureRandom, type RandomSource } from "./random.js";
import { PIECE_SHAPES, shapeSvg } from "./shapes.js";
import type { SliderChallengeRecord, SliderChallengeResponse } from "./types.js";

export const CANVAS_WIDTH = 320;
export const CANVAS_HEIGHT = 200;
export const PIECE_SIZE = 60;
const MIN_PROGRESS_BPS = 1_600;
const MAX_PROGRESS_BPS = 8_400;
const EDGE_PADDING = 12;
const BPS_SCALE = 10_000;

export interface GenerateInput {
  ttlMs: number;
  now: number;
}

export interface GeneratedChallenge {
  challengeId: string;
  record: SliderChallengeRecord;
  response: SliderChallengeResponse;
}

export interface ChallengeGenerator {
  generate(input: GenerateInput): Promise<GeneratedChallenge>;
}

/**
 * Generates a challenge in canonical image coordinates and stores only normalized
 * progress (basis points). Browser CSS pixels never enter the answer.
 */
export class SliderImageGenerator implements ChallengeGenerator {
  constructor(
    private readonly backgrounds: BackgroundPool,
    private readonly tolerancePx: number,
    private readonly random: RandomSource = secureRandom,
  ) {}

  async generate({ ttlMs, now }: GenerateInput): Promise<GeneratedChallenge> {
    const background = await this.backgrounds.next(this.random);
    const shape = PIECE_SHAPES[this.random.int(0, PIECE_SHAPES.length)]!;
    const targetProgressBps = this.random.int(MIN_PROGRESS_BPS, MAX_PROGRESS_BPS + 1);
    const travel = CANVAS_WIDTH - PIECE_SIZE;
    const gapLeft = Math.round((targetProgressBps / BPS_SCALE) * travel);
    const maxTop = CANVAS_HEIGHT - PIECE_SIZE - EDGE_PADDING;
    const pieceTop = this.random.int(EDGE_PADDING, maxTop + 1);

    const mask = await sharp(shapeSvg(shape, "#ffffff")).png().toBuffer();
    const crop = await sharp(background)
      .ensureAlpha()
      .extract({ left: gapLeft, top: pieceTop, width: PIECE_SIZE, height: PIECE_SIZE })
      .png()
      .toBuffer();
    const piece = await sharp(crop)
      .composite([{ input: mask, blend: "dest-in" }])
      .png({ compressionLevel: 9 })
      .toBuffer();

    const holeMask = await sharp(shapeSvg(shape, "#000000", 0.58)).png().toBuffer();
    const backgroundWithGap = await sharp(background)
      .composite([{ input: holeMask, left: gapLeft, top: pieceTop }])
      .webp({ quality: 84, effort: 4 })
      .toBuffer();

    const toleranceBps = Math.max(1, Math.round((this.tolerancePx / travel) * BPS_SCALE));
    const record: SliderChallengeRecord = {
      targetProgressBps,
      toleranceBps,
      canvasWidth: CANVAS_WIDTH,
      canvasHeight: CANVAS_HEIGHT,
      pieceWidth: PIECE_SIZE,
      pieceHeight: PIECE_SIZE,
      pieceTop,
      issuedAt: now,
      expiresAt: now + ttlMs,
    };

    const challengeId = this.random.id();
    return {
      challengeId,
      record,
      response: {
        challengeId,
        background: `data:image/webp;base64,${backgroundWithGap.toString("base64")}`,
        piece: `data:image/png;base64,${piece.toString("base64")}`,
        canvas: { width: CANVAS_WIDTH, height: CANVAS_HEIGHT },
        pieceBox: { width: PIECE_SIZE, height: PIECE_SIZE, top: pieceTop },
        expiresInMs: ttlMs,
      },
    };
  }
}
