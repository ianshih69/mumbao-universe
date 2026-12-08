import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("booking general accommodation deposit disclosure", () => {
  it("uses the same separate NT$6,000 deposit in all five villa summaries", () => {
    const source = readFileSync(
      new URL("../../pages/Booking.tsx", import.meta.url),
      "utf8",
    );

    expect(source).toContain(
      "const generalAccommodationDepositAmount = 6_000;",
    );
    expect(source).toContain(
      "入住時另收，不計入住宿總價、訂金 30% 或尾款 70%",
    );
    expect(
      source.match(/<GeneralAccommodationDepositRow \/>/g),
    ).toHaveLength(5);
  });
});
