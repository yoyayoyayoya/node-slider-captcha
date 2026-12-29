import { randomBytes, randomInt } from "node:crypto";

export interface RandomSource {
  int(minInclusive: number, maxExclusive: number): number;
  id(bytes?: number): string;
}

export const secureRandom: RandomSource = {
  int(minInclusive, maxExclusive) {
    return randomInt(minInclusive, maxExclusive);
  },
  id(bytes = 24) {
    return randomBytes(bytes).toString("base64url");
  },
};
