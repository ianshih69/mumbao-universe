import { describe, expect, it } from "vitest";
import { stayGuideSections, dogStayPolicy } from "@/data/stayGuide";
import { resolveBookingPetPlan } from "@/lib/bookings/bookingGuestRules";
import { addCalendarDays } from "@/lib/bookings/bookingCalendarView";
import { locales } from "./locale";
import { translate } from "./translate";

const lines = (section: string) =>
  stayGuideSections.find(item => item.id === section)!.paragraphs.flatMap(p => p.split("\n"));
const cancellation = lines("cancellation").at(-7)!;
const nextTier = lines("cancellation").at(-6)!;

describe("2026-12-09 direct booking policy", () => {
  it.each([
    ["2027-01-05", 15, 9000],
    ["2027-01-06", 14, 9000],
    ["2027-01-07", 13, 6300],
    ["2027-01-10", 10, 6300],
  ] as const)("matches the published tier on %s for January 20", (date, days, expected) => {
    // This is a disclosure check only; no refund is executed. Compare local calendar days.
    expect(addCalendarDays(date, days)).toBe("2027-01-20");
    const rule = cancellation.match(/距入住日 (\d+) 天（含）以上取消，全額退還已付的訂房訂金；訂金為住宿總額的 (\d+)%/)!;
    const tier = nextTier.match(/入住日前 (\d+) 日至 (\d+) 日取消：退回 (\d+)% 訂金/)!;
    const rate = days >= Number(rule[1]) ? 100 :
      days >= Number(tier[1]) && days <= Number(tier[2]) ? Number(tier[3]) : null;
    expect(rate).not.toBeNull();
    const paid = 30_000 * Number(rule[2]) / 100;
    expect([paid, 30_000 - paid, paid * Number(rate) / 100]).toEqual([9000, 21000, expected]);
  });

  it.each(locales)("keeps force majeure independent of the ordinary schedule in %s", locale => {
    const provision = translate(lines("cancellation").find(text => text.includes("契約無法履行時，我們會"))!, locale);
    expect(provision).toMatch(/契約無法履行|impossible to fulfil|履行できない|이행할 수 없는/);
    expect(provision).toMatch(/無息退還已支付的全部訂金及其他費用|deposit and any other charges you have paid, in full and without interest|予約金およびその他の費用を、利息を付さず速やかに全額返金|예약금과 기타 비용 전액을 이자 없이 즉시 환불/);
    expect(provision).toMatch(/協議新的入住日期|agree on a new date|ご相談のうえ|숙소와 협의/);
    expect(provision).not.toMatch(/停止上班|恕不接受改期|13|14/);
  });

  it.each(locales)("keeps thresholds and fees distinct in %s", locale => {
    expect(translate(cancellation, locale)).toMatch(/14 天（含）以上|at least 14 days|14日前当日を含む|14일 전 당일 포함/);
    expect(translate(cancellation, locale)).toMatch(/30[%％]/);
    expect(translate(nextTier, locale)).toMatch(/10.*13.*70[%％]/);
    const deposit = translate(lines("deposit")[0], locale);
    expect(deposit).toContain("NT$6,000");
    expect(deposit).toMatch(/退房後|After check-out|チェックアウト後|체크아웃 후/);
    expect(deposit).toMatch(/無損壞或其他應扣款事項|no damage and no other deduction|破損やその他の差し引くべき費用がない|파손이나 그 밖의 공제 사유가 없는/);
    expect(translate(lines("house-safety")[0], locale)).toContain("NT$10,000");
    expect(translate(lines("guests").at(-1)!, locale)).not.toMatch(/寵物|犬|pet|dog|ペット|반려/i);
    const copy = translate(dogStayPolicy, locale);
    const plan = resolveBookingPetPlan({nights: 1, dogUnder10kgCount: 1, dog10To20kgCount: 1, dogOver20kgCount: 1});
    expect(copy.match(/NT\$\d+(?:,\d{3})*/g)).toEqual(["NT$500","NT$800","NT$1,200"]);
    expect(plan.petFeeBreakdown.map(t => t.unitPrice)).toEqual([500, 800, 1200]);
    expect(plan.petFeeTotal).toBe(2500);
    expect(plan.petDepositAmount).toBe(3000);
  });
});
