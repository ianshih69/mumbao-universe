// Temporary public-release boundary. Do not calculate a second price here.
// The independently verified family pricing branch replaces this guard after approval.
export const familyReviewReply = "這筆住宿試算涉及兒童的年齡及床位安排，總額請由管家核對。您可以私訊官方 LINE，讓管家依每位孩子的年齡、是否佔床及住宿晚數確認費用。";

const familyTerms = /兒童|孩童|孩子|小孩|小朋友|幼童|幼兒|嬰兒|嬰幼兒|寶寶|不[佔占]床|添い寝|子供|お子様|어린이|유아|아동|children|\bchild\b|\bkids?\b|\binfants?\b|\bbab(?:y|ies)\b|[\d一二兩三四五六七八九十]+\s*(?:歲|歳|살)|大\s*[\d零一二兩三四五六七八九十]+\s*小/u;
const noChildren = /(?:沒有|不帶|無|零|(?<!\d)0)\s*(?:位|個|名)?\s*(?:小孩|兒童|幼兒|嬰兒)|adults? only|no children/giu;
const price = /多少|報價|試算|總[共額價]|合計|費用|價格|幾多|how much|\b(?:total|quote|price|cost)\b|いくら|見積|合計|얼마|견적|총액/iu;
const money = /(?:TWD|NT\$|NTD|新[臺台]幣)\s*[\d,]+|\d[\d,]*\s*元/iu;
const normalized = s => String(s || "").normalize("NFKC").toLowerCase();
const family = s => familyTerms.test(normalized(s).replace(noChildren, ""));
const familyState = s => s?.family_quote_under_review === true || s?.child_count > 0 ||
  s?.infant_count > 0 || s?.child_ages_years?.length > 0;

export function isNewChildFreeQuote(message, state) {
  const text = normalized(message);
  return text.replace(noChildren, "") !== text && !family(text) && !/[「『“"]|假設|如果|並非|不是沒有|並不是|並非沒有/u.test(text) &&
    !state?.child_count && !state?.infant_count && state?.adult_count > 0 &&
    /包棟|住宿|入住|villa|stay/i.test(text);
}

export function needsFamilyQuoteReview({ message, previous, state, history = [], route = {}, final = false }) {
  if (isNewChildFreeQuote(message, state)) return false;
  const priorParty = [...history].reverse().find(row => row.provider_used === "family_quote_review" ||
    (row.sender === "user" && (family(row.message) || isNewChildFreeQuote(row.message, state))));
  const seenFamily = family(message) || familyState(previous) || familyState(state) ||
    priorParty?.provider_used === "family_quote_review" || family(priorParty?.message);
  if (!seenFamily || ["human_takeover", "scope_guard"].includes(route.route)) return false;
  const meta = route.semanticMetadata || {};
  const publishesQuote = route.providerUsed === "official_pricing" || meta.total_price_amount != null ||
    meta.lodging_price_amount != null || (!route.matchedFaqIds?.length &&
    money.test(route.answer || "") && /住宿小計|住宿總額|合計|共計|住.{0,5}晚|包棟.{0,8}(?:晚|TWD|NT\$)/iu.test(route.answer));
  const current = normalized(message);
  const personalRequest = price.test(current) &&
    (/住.{0,5}[晚夜]|包棟|\d\s*月\s*\d|\d[/-]\d|\d\s*(?:個|位)?(?:大人|成人)|大\d+小|total|總[額價]|合計|見積|총액/iu.test(current) ||
      (previous?.family_quote_under_review && /多少|總共|費用/.test(current)));
  // Known public policy answers remain available while a personal quote is on hold.
  const policyOnly = !publishesQuote && !route.shouldCallDeepSeek &&
    (route.matchedFaqIds?.length || meta.dialogue_lane === "informational") &&
    !personalRequest;
  if (policyOnly || route.providerUsed === "family_quote_review" ||
      (route.route === "ask_human" && !publishesQuote && !personalRequest)) return false;
  if (previous?.family_quote_under_review && personalRequest) return true;
  return publishesQuote || (route.shouldCallDeepSeek && (final || price.test(current) || previous?.family_quote_under_review)) ||
    (personalRequest && !meta.reconciliation_action &&
      (!meta.reconciliation_reason && route.providerUsed === "structured_turn_clarification" ||
       meta.action_executor_result === "freshness_guard_blocked_pricing" || money.test(route.answer || "")));
}

export function familyReviewRoute(route) {
  return { ...route, route: "ask_human", providerUsed: "family_quote_review", answerMode: "ask_human",
    answer: familyReviewReply, notice: familyReviewReply, reason: "unconfirmed_family_quote",
    shouldCallDeepSeek: false, shouldMarkNeedsHuman: true, aiSkipped: true, knowledgeGap: false,
    // Do not forward totals, context proposals, or stale quote-confirmation metadata.
    semanticMetadata: { family_quote_under_review: true, needs_human: true,
      pricing_called: Boolean(route.semanticMetadata?.pricing_called), total_price_amount: null },
    conversationContextPatch: null };
}
