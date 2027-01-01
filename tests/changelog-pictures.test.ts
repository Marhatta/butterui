import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { entries } from "@/app/changelog/_entries";

test("every changelog picture is there, in all three sizes", () => {
  for (const { id, image } of entries) {
    if (!image) continue;
    for (const size of ["", "-400", "-800"]) {
      const file = `public${image.src.replace(".webp", `${size}.webp`)}`;
      expect(existsSync(file), `${id}: ${file}`).toBe(true);
    }
  }
});
