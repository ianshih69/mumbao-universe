export type StayType = "villa" | "room";
export type PetType = "dog" | "cat" | "other";
export type BookingPetTypeValue = PetType | "";
export type BookingPackageType = "villa_10" | "villa_18";

export type BookingPublicSettings = {
  bookingWindowMonths: number;
  bookingWindowLabel: string;
  allowVillaBooking: boolean;
  allowRoomBooking: boolean;
  roomPricingPreviewEnabled?: boolean;
  roomCheckoutEnabled?: boolean;
  totalRoomCount: number;
  allowPets: boolean;
};

export type BookingAvailabilityResult = {
  available: boolean;
  checkIn: string;
  checkOut: string;
  settings?: BookingPublicSettings;
};

export type BookingCalendarResult = {
  from: string;
  to: string;
  maxDate: string;
  unavailableDates: string[];
  days?: Array<{
    date: string;
    roomBookingEnabled?: boolean;
    roomBookable?: boolean;
    villaBookable?: boolean;
    roomFirstNightFrom?: number | null;
    saleMode?: string | null;
    sale_mode?: string | null;
    isAvailable?: boolean | null;
    is_available?: boolean | null;
    remainingRooms?: number | null;
    remaining_rooms?: number | null;
    unavailableReason?: string | null;
    unavailable_reason?: string | null;
  }>;
  settings: BookingPublicSettings;
};

export type BookingPricingBreakdownNight = {
  date: string;
  guestPricingSource?: "base_plus_configured_fee";
  guest11To18Fee?: number;
  guest19To20Fee?: number;
  base10GuestPriceOverride?: boolean;
  calendarDiscountRate?: number;
  calendarDiscountSource?: "daily_override" | "holiday" | "friday" | "saturday" | "weekday" | "legacy_no_calendar_discount";
  calendarDiscountAmount?: number;
  priceAfterCalendarDiscount?: number;
  dayType: "weekday" | "friday" | "holiday";
  dayTypeLabel: string;
  price: number;
  preDiscountPrice?: number;
  discountType?: "consecutive_stay_95" | string | null;
  discountRate?: number;
  discountAmount?: number;
  adultLodgingPreDiscountAmount?: number;
  adultLodgingAmount?: number;
  adultRateBreakdownStatus?: "resolved" | "fallback";
  adultRateBreakdownMatches?: boolean;
  base10GuestRate?: number | null;
  adult18GuestRate?: number | null;
  adultIncrementRate?: number | null;
  formalAdultGuestCount?: number;
  formalAdultPrice?: number;
  baseGuestCount?: number;
  basePrice?: number;
  regularExtraAdultCount?: number;
  regularExtraAdultRate?: number | null;
  regularExtraAdultFeeAmount?: number;
  extraAdultCount?: number;
  extraAdultUnitPrice?: number;
  extraAdultFeeAmount?: number;
  extraBedAdultCount?: number;
  extraBedAdultRate?: number;
  extraBedAdultFeeAmount?: number;
  extraBedCount?: number;
  extraBedUnitPrice?: number;
  extraBedAmount?: number;
  chargeableInfantCount?: number;
  infantFeeUnitPrice?: number;
  chargeableChildCount?: number;
  childFeeUnitPrice?: number;
  childFeeAmount?: number;
  childFeeOriginalAmount?: number;
  petFeeOriginalAmount?: number;
  petFeeAmount?: number;
  petFeeDiscountRate?: number;
  petFeeDiscountType?: string | null;
  petFeeDiscountAmount?: number;
  petFeeBreakdown?: BookingPetFeeBreakdownItem[];
  dogUnder10kgCount?: number;
  dog10To20kgCount?: number;
  dogOver20kgCount?: number;
  dogCount?: number;
  petDepositAmount?: number;
  specialDateLabel?: string | null;
  ruleSetId: string;
  ruleSetName: string;
  actualGuestCount: number;
  pricingGuestCount: number;
  packageType: BookingPackageType;
  packageLabel: string;
  roomPlanHeadcount?: number | null;
  doubleBedCount?: number | null;
  singleBedCount?: number | null;
  sleepCapacity?: number | null;
  roomCountMin?: number | null;
  roomCountMax?: number | null;
  selectedRoomOptionId?: string | null;
  selectedRoomOption?: BookingRoomOption | null;
};

export type BookingRoomOption = {
  id: string;
  quadRoomCount: number;
  doubleRoomCount: number;
  roomCount: number;
  doubleBedCount: number;
  singleBedCount?: number;
  sleepCapacity: number;
};

export type BookingBreakfastAddonInput = {
  date: string;
  quantity: number;
};

export type BookingBreakfastAddonEntry = BookingBreakfastAddonInput & {
  unitPrice: number;
  subtotal: number;
};

export type BookingPetFeeBreakdownItem = {
  key: "under10kg" | "mid10to20kg" | "over20kg" | string;
  label: string;
  count: number;
  unitPrice: number;
  nightlyAmount?: number;
  discountedNightlyAmount?: number;
  discountedNightCount?: number;
  discountType?: string | null;
  discountRate?: number;
  discountAmount?: number;
  originalAmount?: number;
  total: number;
};

export type BookingPricingResult = {
  room?: BookingSelectedRoom;
  status: "resolved" | "unavailable";
  reason?: string;
  ruleSetId: string | null;
  ruleSetName: string | null;
  ruleSets: Array<{
    id: string;
    name: string;
    effectiveFrom: string;
    effectiveTo: string;
    depositRate: number;
  }>;
  breakdown: BookingPricingBreakdownNight[];
  subtotal: number | null;
  total: number | null;
  depositRate: number | null;
  depositAmount: number | null;
  balanceAmount: number | null;
  lodgingSubtotal?: number | null;
  adultCount?: number;
  childCount?: number;
  infantCount?: number;
  actualGuestCount?: number;
  bedGuestCount?: number;
  chargeableInfantCount?: number;
  infantFeeUnitPrice?: number;
  chargeableChildCount?: number;
  childFeeUnitPrice?: number;
  nightlyChildFeeOriginalAmount?: number;
  discountedNightlyChildFeeAmount?: number;
  childFeeDiscountRate?: number;
  childFeeOriginalTotal?: number;
  childFeeDiscountTotal?: number;
  childFeeTotal?: number;
  dogUnder10kgCount?: number;
  dog10To20kgCount?: number;
  dogOver20kgCount?: number;
  dogCount?: number;
  petFeeBreakdown?: BookingPetFeeBreakdownItem[];
  nightlyPetFeeAmount?: number;
  nightlyPetFeeOriginalAmount?: number;
  discountedNightlyPetFeeAmount?: number;
  discountedPetNightCount?: number;
  petFeeDiscountRate?: number;
  petFeeOriginalTotal?: number;
  petFeeDiscountTotal?: number;
  petFeeTotal?: number;
  petDepositAmount?: number;
  breakfastUnitPrice?: number;
  breakfastAddonEntries?: BookingBreakfastAddonEntry[];
  breakfastAddonQuantity?: number;
  breakfastAddonTotal?: number;
  regularExtraAdultCount?: number;
  regularExtraAdultFeeTotal?: number;
  extraAdultCount?: number;
  extraAdultUnitPrice?: number;
  extraAdultFeeTotal?: number;
  extraBedAdultCount?: number;
  extraBedAdultUnitPrice?: number;
  extraBedAdultFeeTotal?: number;
  roomPlanHeadcount?: number | null;
  doubleBedCount?: number | null;
  singleBedCount?: number | null;
  sleepCapacity?: number | null;
  roomCountMin?: number | null;
  roomCountMax?: number | null;
  roomOptions?: BookingRoomOption[];
  defaultRoomOptionId?: string;
  defaultRoomOption?: BookingRoomOption | null;
  selectedRoomOptionId?: string | null;
  selectedRoomOption?: BookingRoomOption | null;
  missingDate?: string;
  missingDayType?: string;
  missingGuestCount?: number;
  missingRuleSetId?: string;
};

export type BookingPriceQuoteResult = {
  status: "resolved" | "unavailable";
  checkIn: string;
  checkOut: string;
  stayType: StayType;
  adults: number;
  children: number;
  infants: number;
  guestCount: number;
  pricingGuestCount: number | null;
  packageType: BookingPackageType | null;
  packageLabel: string | null;
  nights: number;
  pricing: BookingPricingResult;
};

export type BookingRequestPayload = {
  room_id?: string;
  guest_count?: number;
  client_request_id?: string;
  guest_name: string;
  email: string;
  phone: string;
  check_in: string;
  check_out: string;
  stay_type: StayType;
  selected_package_type: BookingPackageType;
  adults: number;
  children: number;
  infants: number;
  selected_room_option_id: string;
  room_count: number;
  has_pets: boolean;
  pet_count: number;
  pet_type: BookingPetTypeValue;
  pet_notes: string;
  dog_under_10kg_count: number;
  dog_10_to_20kg_count: number;
  dog_over_20kg_count: number;
  breakfast_addons?: BookingBreakfastAddonInput[];
  notes: string;
};

export type BookingSubmitResult = {
  ok: boolean;
  requestId: string;
  recoveryToken?: string;
  request: {
    id: string;
    booking_reference: string | null;
    status: string;
    check_in: string;
    check_out: string;
    created_at: string | null;
    hold_expires_at: string | null;
    payment_reported_at: string | null;
    review_expires_at: string | null;
  };
  pricing?: {
    quotedTotal: number | null;
    depositRate: number | null;
    depositAmount: number | null;
    balanceAmount: number | null;
    pricingBreakdown: BookingPricingResult;
  };
  summary?: {
    stayType?: StayType;
    room?: BookingSelectedRoom | null;
    adultCount: number;
    childCount: number;
    infantCount: number;
    dogUnder10kgCount: number;
    dog10To20kgCount: number;
    dogOver20kgCount: number;
    dogCount: number;
    nightCount: number;
    selectedRoomOption: BookingRoomOption | null;
    breakfastAddonEntries: BookingBreakfastAddonInput[];
  };
  contact?: {
    maskedEmail: string;
    maskedPhone: string;
  };
  payment?: BookingPaymentSettings;
};

export type BookingPaymentSettings = {
  enabled: boolean;
  method?: "bank_transfer";
  currency?: "TWD" | string;
  status?: string | null;
  serverNow?: string | null;
  holdExpiresAt?: string | null;
  paymentReportedAt?: string | null;
  reviewExpiresAt?: string | null;
  bank?: {
    name: string;
    code: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  report?: {
    status?: string | null;
    bankLast5: string | null;
    payerName: string | null;
    reportedAt: string | null;
    verifiedAt: string | null;
  } | null;
};

export type BookingCancellationReasonCode =
  | "schedule_change"
  | "guest_count_change"
  | "weather"
  | "other";

export type BookingManageResult = {
  ok: boolean;
  requestId: string;
  managePath?: string;
  booking: {
    bookingReference: string;
    statusLabel: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    stayType: StayType;
    room?: BookingSelectedRoom | null;
    adults: number;
    children: number;
    infants: number;
    roomCount: number | null;
    selectedRoomOption?: BookingRoomOption | null;
    breakfastEntries: BookingBreakfastAddonInput[];
    dogCount: number;
    hasPets: boolean;
    quotedTotal: number | null;
    depositAmount: number | null;
    balanceAmount: number | null;
    contact: {
      email: string;
      phone: string;
    };
  };
  payment: BookingPaymentSettings & {
    label?: string;
  };
  cancellation: {
    statusLabel: string;
    requestedAt?: string | null;
    reviewedAt?: string | null;
    publicNote?: string | null;
  };
  actions: {
    canReportBankTransfer: boolean;
    canDirectCancel: boolean;
    canRequestCancellation: boolean;
  };
};

export type BookingPaymentReportPayload = {
  recoveryToken: string;
  bankLast5: string;
  payerName?: string;
  notes?: string;
};

export class BookingApiError extends Error {
  status: number;
  code: string;
  holdExpiresAt: string | null;
  retryAfterSeconds: number | null;

  constructor({
    message,
    status,
    code,
    holdExpiresAt,
    retryAfterSeconds,
  }: {
    message: string;
    status: number;
    code?: string;
    holdExpiresAt?: string | null;
    retryAfterSeconds?: number | null;
  }) {
    super(message);
    this.name = "BookingApiError";
    this.status = status;
    this.code = code || "request_failed";
    this.holdExpiresAt = holdExpiresAt || null;
    this.retryAfterSeconds = Number.isInteger(retryAfterSeconds) ? retryAfterSeconds ?? null : null;
  }
}

async function bookingRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/booking${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || data == null) {
    throw new BookingApiError({
      message: data?.message || data?.error || "目前無法讀取訂房資料，請稍後再試。",
      status: response.ok ? 502 : response.status,
      code: data?.code || data?.error,
      holdExpiresAt: data?.hold_expires_at,
      retryAfterSeconds: data?.retry_after_seconds,
    });
  }

  return data as T;
}

export function checkBookingAvailability(checkIn: string, checkOut: string) {
  const params = new URLSearchParams({ action: "availability", checkIn, checkOut });
  return bookingRequest<BookingAvailabilityResult & { ok: boolean }>(`?${params.toString()}`);
}

export function fetchBookingCalendar(from: string, guestCount?: number) {
  const params = new URLSearchParams({ action: "calendar", from });
  if (guestCount !== undefined) params.set("guestCount", String(guestCount));
  return bookingRequest<BookingCalendarResult & { ok: boolean }>(`?${params.toString()}`);
}

export type BookingSelectedRoom = {
  roomId: string; code: string; publicName: string; capacity: number;
};
export type PricedRoomOption = {
  roomId: string; code: string; publicName: string; nights: number;
  capacity?: number;
  guestCapacityEligible?: boolean;
  pricingStatus: "configured" | "not_configured"; price: number | null;
  pricingBreakdown: { breakdown: { date: string; finalNightPrice: number; basePrice?: number; calendarDiscountRate?: number; priceAfterCalendarDiscount?: number; stayDiscountRate?: number }[] } | null;
};
export type RoomPriceAvailability = {
  roomBookingEnabled: boolean; roomCheckoutEnabled: boolean;
  availableRoomOptions: PricedRoomOption[];
};
export function fetchRoomPriceAvailability(checkIn: string, checkOut: string, guestCount?: number) {
  const params = new URLSearchParams({ action: "room-availability", checkIn, checkOut });
  if (guestCount !== undefined) params.set("guestCount", String(guestCount));
  return bookingRequest<RoomPriceAvailability>(`?${params}`);
}

export function isRoomOptionEligible(room: PricedRoomOption, guestCount: number) {
  return room.guestCapacityEligible === true && Number.isInteger(room.capacity) &&
    guestCount > 0 && guestCount <= room.capacity! && room.pricingStatus === "configured" &&
    typeof room.price === "number" && Number.isFinite(room.price) && room.price >= 0 &&
    Boolean(room.pricingBreakdown);
}

export function bookingSubmitAttempt(payload: BookingRequestPayload, previous: { key: string; id: string } | null) {
  const { client_request_id: _id, ...body } = payload;
  const key = JSON.stringify(body);
  return previous?.key === key ? previous : { key, id: crypto.randomUUID() };
}

export function fetchBookingQuote({
  checkIn,
  checkOut,
  stayType,
  packageType,
  adults,
  children,
  infants,
  dogUnder10kgCount,
  dog10To20kgCount,
  dogOver20kgCount,
  breakfastAddons = [],
  selectedRoomOptionId,
  roomCount,
  roomId,
}: {
  checkIn: string;
  checkOut: string;
  stayType: StayType;
  packageType: BookingPackageType;
  adults: number;
  children: number;
  infants: number;
  dogUnder10kgCount: number;
  dog10To20kgCount: number;
  dogOver20kgCount: number;
  breakfastAddons?: BookingBreakfastAddonInput[];
  selectedRoomOptionId: string;
  roomCount: number;
  roomId?: string;
}) {
  const params = new URLSearchParams({
    action: "quote",
    checkIn,
    checkOut,
    stayType,
    packageType,
    adults: String(adults),
    children: String(children),
    infants: String(infants),
    dogUnder10kgCount: String(dogUnder10kgCount),
    dog10To20kgCount: String(dog10To20kgCount),
    dogOver20kgCount: String(dogOver20kgCount),
    breakfastAddons: JSON.stringify(breakfastAddons),
    selectedRoomOptionId,
    roomCount: String(roomCount),
  });
  if (roomId) params.set("roomId", roomId);
  return bookingRequest<BookingPriceQuoteResult & { ok: boolean }>(`?${params.toString()}`);
}

export function submitBookingRequest(payload: BookingRequestPayload, customerAccessToken?: string | null) {
  return bookingRequest<BookingSubmitResult>(
    "?action=request",
    {
      method: "POST",
      headers: customerAccessToken ? { Authorization: `Bearer ${customerAccessToken}` } : undefined,
      body: JSON.stringify(payload),
    }
  );
}

export function recoverBookingRequest(recoveryToken: string) {
  return bookingRequest<BookingSubmitResult>(
    "?action=recover",
    {
      method: "POST",
      body: JSON.stringify({ recoveryToken }),
    }
  );
}

export function reportBookingBankTransfer(payload: BookingPaymentReportPayload) {
  return bookingRequest<BookingSubmitResult & { idempotent?: boolean }>(
    "?action=report-payment",
    {
      method: "POST",
      credentials: "include",
      body: JSON.stringify(payload),
    }
  );
}

export function lookupBookingOrder(payload: { bookingReference: string; contact: string }) {
  return bookingRequest<BookingManageResult>(
    "?action=lookup",
    {
      method: "POST",
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );
}

export function fetchBookingManageSession() {
  return bookingRequest<BookingManageResult>("?action=manage", { credentials: "include" });
}

export function submitBookingCancellation(payload: {
  reasonCode: BookingCancellationReasonCode;
  reasonText?: string;
}) {
  return bookingRequest<BookingManageResult>(
    "?action=cancel",
    {
      method: "POST",
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );
}

export function reportBookingManageBankTransfer(payload: {
  bankLast5: string;
  payerName?: string;
  notes?: string;
}) {
  return bookingRequest<BookingManageResult>(
    "?action=manage-report-payment",
    {
      method: "POST",
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );
}
