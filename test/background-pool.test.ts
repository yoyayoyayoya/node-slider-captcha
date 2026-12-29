import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { BackgroundPool } from "../src/captcha/background-pool.js";

test("built-in background pool provides 12 distinct procedural themes", async () => {
  const pool = await BackgroundPool.create({ assetsDir: "", width: 320, height: 200 });
  const hashes = new Set<string>();
  let observedUpperBound = 0;

  for (let theme = 0; theme < 12; theme += 1) {
    const buffer = await pool.next({
      int(_min, maxExclusive) {
        observedUpperBound = maxExclusive;
        return theme;
      },
      id: () => "unused",
    });
    hashes.add(createHash("sha256").update(buffer).digest("hex"));
  }

  assert.equal(observedUpperBound, 12);
  assert.equal(hashes.size, 12);
});
