import { readFileSync } from "node:fs";

// Keep the original signed-off copy intact. Only the dog policy was added on 2026-12-09.
const original = readFileSync(new URL("./facilities-approved-20261114.txt", import.meta.url), "utf8");
export const approvedFacilities = original.replace(
  "誰說住進當代藝術館",
  "預訂單間或包棟都歡迎攜犬入住。每隻狗狗每晚依體重收費：10 公斤以下（含）NT$500；超過 10 公斤至 20 公斤（含）NT$800；超過 20 公斤 NT$1,200。請於入住前告知狗狗隻數與每隻的體重。\n誰說住進當代藝術館",
);
