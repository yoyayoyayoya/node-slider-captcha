import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { BackgroundPool } from "../src/captcha/background-pool.js";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PIECE_SIZE,
  SliderImageGenerator,
} from "../src/captcha/generator.js";

function decodeDataUri(uri: string): Buffer {
  const comma = uri.indexOf(",");
  assert.ok(comma > 0, "expected a data URI");
  return Buffer.from(uri.slice(comma + 1), "base64");
}

test("generator emits canonical images without exposing the answer", async () => {
  const pool = await BackgroundPool.create({ assetsDir: "", width: CANVAS_WIDTH, height: CANVAS_HEIGHT });
  const sequence = [0, 2, 5_000, 44]; // theme, shape, target progress, piece top
  const generator = new SliderImageGenerator(
    pool,
    4,
    {
      int: () => sequence.shift()!,
      id: () => "challenge_ABCDEFGH12345678",
    },
  );

  const generated = await generator.generate({ ttlMs: 90_000, now: 1_000 });

  assert.equal(generated.challengeId, "challenge_ABCDEFGH12345678");
  assert.equal(generated.response.challengeId, generated.challengeId);
  assert.deepEqual(Object.keys(generated.response).sort(), [
    "background",
    "canvas",
    "challengeId",
    "expiresInMs",
    "piece",
    "pieceBox",
  ]);
  assert.equal(generated.record.targetProgressBps, 5_000);
  assert.equal(generated.record.pieceTop, 44);
  assert.equal(generated.record.toleranceBps, Math.round((4 / (CANVAS_WIDTH - PIECE_SIZE)) * 10_000));
  assert.equal(generated.record.issuedAt, 1_000);
  assert.equal(generated.record.expiresAt, 91_000);

  const background = decodeDataUri(generated.response.background);
  const piece = decodeDataUri(generated.response.piece);
  const backgroundMeta = await sharp(background).metadata();
  const pieceMeta = await sharp(piece).metadata();
  assert.equal(backgroundMeta.format, "webp");
  assert.equal(backgroundMeta.width, CANVAS_WIDTH);
  assert.equal(backgroundMeta.height, CANVAS_HEIGHT);
  assert.equal(pieceMeta.format, "png");
  assert.equal(pieceMeta.width, PIECE_SIZE);
  assert.equal(pieceMeta.height, PIECE_SIZE);
  assert.equal(pieceMeta.hasAlpha, true);

  const { data, info } = await sharp(piece).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let transparent = 0;
  let opaque = 0;
  for (let offset = 3; offset < data.length; offset += info.channels) {
    if (data[offset] === 0) transparent += 1;
    if (data[offset]! > 240) opaque += 1;
  }
  assert.ok(transparent > 0, "shape mask must leave transparent pixels");
  assert.ok(opaque > 0, "shape must contain visible pixels from the source crop");
});
