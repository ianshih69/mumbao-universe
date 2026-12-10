// Publication scope only; never use this list to infer physical capacity or availability.
const codes = new Set(["S521", "S360", "S530", "S666", "S888"]);
export const isPublicRoomCode = code => codes.has(code);
