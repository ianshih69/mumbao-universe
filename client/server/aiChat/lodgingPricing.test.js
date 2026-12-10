import { describe, expect, it } from "vitest";
import { buildConversationContextUpdate } from "./conversationContext.js";
import {
  buildOfficialPricingResolution,
  buildOfficialPricingRouteOverride,
  buildTransactionalPricingResponsePlan,
  classifyPricingReplyIntent,
} from "./lodgingPricing.js";

const ruleSet = {
  id: "00000000-0000-4000-8000-000000000110",
  name: "試營運包棟房價",
  effective_from: "2026-11-01",
  effective_to: "2027-02-01",
  deposit_rate: 0.3,
  is_active: true,
};
const matrix = {
  10: { weekday: 25000, friday: 32000, holiday: 39000 },
  11: { weekday: 26250, friday: 33250, holiday: 40250 },
  12: { weekday: 27500, friday: 34500, holiday: 41500 },
  13: { weekday: 28750, friday: 35750, holiday: 42750 },
  14: { weekday: 30000, friday: 37000, holiday: 44000 },
  15: { weekday: 31250, friday: 38250, holiday: 45250 },
  16: { weekday: 32500, friday: 39500, holiday: 46500 },
  17: { weekday: 33750, friday: 40750, holiday: 47750 },
  18: { weekday: 35000, friday: 42000, holiday: 49000 },
};

function createPricingReader() {
  return async (pathname) => {
    const url = new URL(`https://pricing.test${pathname}`);
    const table = url.pathname.slice(1);
    if (table === "booking_price_rule_sets") return [ruleSet];
    if (table === "booking_special_dates") return [];
    if (table === "booking_package_rates") {
      const guestCount = Number(String(url.searchParams.get("guest_count") || "").replace(/^eq\./, ""));
      const dayType = String(url.searchParams.get("day_type") || "").replace(/^eq\./, "");
      const price = matrix[guestCount]?.[dayType];
      return price == null
        ? []
        : [{
            id: `${guestCount}-${dayType}`,
            rule_set_id: ruleSet.id,
            guest_count: guestCount,
            day_type: dayType,
            nightly_price: price,
            is_active: true,
          }];
    }
    throw new Error(`Unexpected pricing table: ${table}`);
  };
}

const pricingOptions = {
  supabaseRequest: createPricingReader(),
  referenceDate: "2026-09-05",
};

function baseContext(overrides = {}) {
  return {
    active_intent: "pricing",
    current_topic: "booking_price",
    stay_type: "villa",
    check_in: "2026-11-01",
    check_out: "2026-11-02",
    stay_nights: 1,
    adult_count: 10,
    child_count: 0,
    infant_count: 0,
    ...overrides,
  };
}

function route(overrides = {}) {
  return {
    route: "faq_selector_required",
    providerUsed: "faq_selector_required",
    matchedFaqItems: [],
    matchedFaqIds: [],
    shouldCallDeepSeek: true,
    shouldMarkNeedsHuman: false,
    knowledgeGap: false,
    aiSkipped: false,
    answer: "",
    ...overrides,
  };
}

async function overrideFor(message, context) {
  return buildOfficialPricingRouteOverride(context, route(), {
    message,
    recentMessages: [],
    turnAction: "request_quote",
    ...pricingOptions,
  });
}

function parsedContext(message) {
  return buildConversationContextUpdate({
    previousContext: null,
    recentMessages: [],
    message,
    dateInfo: { currentDate: "2026-09-05" },
    nowIso: "2026-09-05T00:00:00.000Z",
  }).context;
}

describe("shared Booking pricing for AI answers", () => {
  it("builds concise transactional response plans without changing quote math", async () => {
    const lodgingContext = baseContext();
    const lodgingResolution = await buildOfficialPricingResolution(
      lodgingContext,
      pricingOptions
    );
    const lodgingPlan = buildTransactionalPricingResponsePlan(
      lodgingContext,
      lodgingResolution
    );
    expect(lodgingPlan).toEqual({
      response_kind: "quote_only",
      primary_answer: "10位成人包棟一晚 TWD 25,000",
      essential_breakdown: [],
      clarification_question: "",
      disclaimer: "",
      answer: "10位成人包棟一晚 TWD 25,000。",
    });

    const dogContext = parsedContext(
      "2026年11月1日10位成人加1隻22公斤狗狗住一晚包棟多少？"
    );
    const dogResolution = await buildOfficialPricingResolution(
      dogContext,
      pricingOptions
    );
    const dogPlan = buildTransactionalPricingResponsePlan(
      dogContext,
      dogResolution
    );
    expect(dogPlan).toEqual({
      response_kind: "quote_with_addons",
      primary_answer: "包棟 TWD 25,000",
      essential_breakdown: ["加狗狗 TWD 1,200"],
      clarification_question: "",
      disclaimer: "另收可退寵物押金 TWD 3,000",
      answer:
        "包棟 TWD 25,000，加狗狗 TWD 1,200，合計 TWD 26,200；另收可退寵物押金 TWD 3,000。",
    });
  });

  it("uses the Booking price matrix for every required adult price", async () => {
    const cases = [
      ["2026-11-01", "2026-11-02", "weekday", 10, 25000],
      ["2026-11-01", "2026-11-02", "weekday", 12, 27500],
      ["2026-11-01", "2026-11-02", "weekday", 15, 31250],
      ["2026-11-01", "2026-11-02", "weekday", 18, 35000],
      ["2026-11-01", "2026-11-02", "weekday", 20, 36600],
      ["2026-11-06", "2026-11-07", "friday", 10, 32000],
      ["2026-11-06", "2026-11-07", "friday", 12, 34500],
      ["2026-11-06", "2026-11-07", "friday", 15, 38250],
      ["2026-11-06", "2026-11-07", "friday", 18, 42000],
      ["2026-11-06", "2026-11-07", "friday", 20, 43600],
      ["2026-11-07", "2026-11-08", "holiday", 10, 39000],
      ["2026-11-07", "2026-11-08", "holiday", 12, 41500],
      ["2026-11-07", "2026-11-08", "holiday", 15, 45250],
      ["2026-11-07", "2026-11-08", "holiday", 18, 49000],
      ["2026-11-07", "2026-11-08", "holiday", 20, 50600],
    ];

    for (const [checkIn, checkOut, dayType, adults, expected] of cases) {
      const result = await buildOfficialPricingResolution(
        baseContext({ check_in: checkIn, check_out: checkOut, adult_count: adults }),
        pricingOptions
      );
      expect(result.lodging_price.amount, `${dayType}/${adults}`).toBe(expected);
      expect(result.total_amount, `${dayType}/${adults}`).toBe(expected);
    }
  });

  it.each([
    [8, 2, 1000, 26000],
    [8, 3, 1500, 26500],
    [10, 3, 1500, 26500],
    [11, 2, 1000, 27250],
  ])("prices %i adults and %i children", async (adults, children, childFee, total) => {
    const result = await buildOfficialPricingResolution(
      baseContext({ adult_count: adults, child_count: children }),
      pricingOptions
    );
    expect(result.child_fee.amount).toBe(childFee);
    expect(result.total_amount).toBe(total);
  });

  it.each([[1, 0], [2, 0], [3, 300], [5, 900]])("prices %i shared-bed infants with two free places", async (infants, fee) => {
    const result = await buildOfficialPricingResolution(
      baseContext({ infant_count: infants }),
      pricingOptions
    );
    expect(result.infant_fee).toMatchObject({ amount: fee, infant_count: infants, free_count_limit: 2 });
    expect(result.child_fee.amount).toBe(0);
    expect(result.total_amount).toBe(25000 + fee);
  });

  it("keeps mixed-age and dog fees at nightly full price and refundable deposits outside the quote", async () => {
    const state = baseContext({ adult_count: 8, infant_count: 3, child_count: 2,
      pet_type: "dog", pet_count: 1, dog_over_20kg_count: 1, pet_weights_kg: [22],
      check_out: "2026-11-03", stay_nights: 2 });
    const result = await buildOfficialPricingResolution(state, pricingOptions);
    expect(result).toMatchObject({
      lodging_price: { amount: 48750 }, infant_fee: { amount: 600 }, child_fee: { amount: 2000 },
      pet_fee: { amount: 2400, deposit_amount: 3000 }, total_amount: 53750,
      booking_quote: { pricing: { depositAmount: 16125, balanceAmount: 37625 } },
    });
    const answer = buildTransactionalPricingResponsePlan(state, result).answer;
    for (const part of ["53,750", "2,000", "600", "2,400", "可退寵物押金 TWD 3,000"]) expect(answer).toContain(part);
  });

  it.each([
    ["2026-11-01", "2026-11-03", 10, 48750],
    ["2026-11-05", "2026-11-07", 10, 55400],
    ["2026-11-06", "2026-11-08", 12, 73925],
  ])("applies the night-2 discount for %s to %s", async (checkIn, checkOut, adults, total) => {
    const result = await buildOfficialPricingResolution(
      baseContext({ check_in: checkIn, check_out: checkOut, stay_nights: 2, adult_count: adults }),
      pricingOptions
    );
    expect(result.total_amount).toBe(total);
    expect(result.booking_quote.pricing.breakdown[0].discountRate).toBe(1);
    expect(result.booking_quote.pricing.breakdown[1].discountRate).toBe(0.95);
  });

  it("supports date-type-only quotes through the same Booking core", async () => {
    const friday = await buildOfficialPricingResolution(
      baseContext({ check_in: null, check_out: null, pricing_day_type: "friday", stay_nights: 1, adult_count: 15 }),
      pricingOptions
    );
    const fridayTwoNights = await buildOfficialPricingResolution(
      baseContext({ check_in: null, check_out: null, pricing_day_type: "friday", stay_nights: 2 }),
      pricingOptions
    );
    expect(friday.total_amount).toBe(38250);
    expect(fridayTwoNights.total_amount).toBe(69050);
    expect(fridayTwoNights.requested_day_types).toEqual(["friday", "holiday"]);
  });

  it("charges the full dog fee each night and discloses the separate deposit", async () => {
    const dogOneNight = await overrideFor("一隻22公斤狗狗住一晚多少？", parsedContext("一隻22公斤狗狗住一晚多少？"));
    const dogTwoNights = await overrideFor("一隻22公斤狗狗住兩晚多少？", parsedContext("一隻22公斤狗狗住兩晚多少？"));
    const mixedDogs = await overrideFor(
      "一隻8公斤狗狗、一隻15公斤狗狗，住一晚多少？",
      parsedContext("一隻8公斤狗狗、一隻15公斤狗狗，住一晚多少？")
    );
    const breakfast = await overrideFor("早餐4份多少？", parsedContext("早餐4份多少？"));
    const deposit = await overrideFor("寵物押金多少？", parsedContext("寵物押金多少？"));
    const incompleteWholeStay = await overrideFor(
      "10位成人加1隻22公斤狗狗包棟多少？",
      parsedContext("10位成人加1隻22公斤狗狗包棟多少？")
    );

    expect(dogOneNight.answer).toContain("TWD 1,200");
    expect(dogTwoNights.answer).toContain("住宿費共 TWD 2,400");
    expect(dogTwoNights.answer).not.toMatch(/95\s*折|九五折/);
    expect(mixedDogs.answer).toContain("TWD 1,300");
    expect(dogTwoNights.answer).toContain("押金 TWD 3,000");
    expect(breakfast.answer).toContain("TWD 1,000");
    expect(breakfast.answer).toContain("不套用住宿第 2 晚起 95 折");
    expect(deposit.answer).toContain("不是狗狗住宿費");
    expect(incompleteWholeStay).toBeNull();
  });

  it.each([
    [1, [2, 0, 0], 1_000],
    [2, [0, 2, 1], 5_600],
    [3, [1, 1, 1], 7_500],
    [4, [0, 0, 2], 9_600],
  ])("quotes mixed dog tiers for %i nights at full nightly rates", async (nights, counts, fee) => {
    const [small, medium, large] = counts;
    const result = await overrideFor("狗狗費用多少？", {
      stay_nights: nights, pet_count: small + medium + large,
      dog_under_10kg_count: small, dog_10_to_20kg_count: medium, dog_over_20kg_count: large,
    });
    expect(result.semanticMetadata).toMatchObject({ pet_fee_amount: fee, pet_deposit_amount: 3000 });
    expect(result.answer).toContain(`住宿費共 TWD ${fee.toLocaleString("en-US")}`);
    expect(result.answer).toContain("押金不計入住宿總價");
    expect(result.answer).not.toMatch(/95\s*折|九五折/);
  });

  it("keeps live availability separate from the static price", async () => {
    const message = "2026年11月1日10位成人住一晚還有房嗎？多少錢？";
    const result = await overrideFor(message, parsedContext(message));
    expect(result.answer).toContain("TWD 25,000");
    expect(result.answer).toContain("實際房況仍須以官網即時訂房系統為準");
    expect(result.answer).not.toMatch(/保證有房|確定有房/);
  });

  it("keeps deterministic pricing intent independent from faq-026", () => {
    expect(classifyPricingReplyIntent({ message: "12人多少？" })).toBe("initial_quote");
    expect(classifyPricingReplyIntent({ message: "早餐4份多少？" })).toBe("initial_quote");
    expect(classifyPricingReplyIntent({ message: "寵物押金是幾多" })).toBe("initial_quote");
  });
});
