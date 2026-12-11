export interface PaymentDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export const emptyPaymentDetails: PaymentDetails = {
  bankName: "",
  accountName: "",
  accountNumber: "",
};

export const demoPaymentDetails: PaymentDetails = {
  bankName: "Demo Bank — not a payment destination",
  accountName: "Somarchef — demo account",
  accountNumber: "0000000000 (demo only)",
};

export const paymentDetailFields: { key: keyof PaymentDetails; label: string; type: string }[] = [
  { key: "bankName", label: "Bank name", type: "text" },
  { key: "accountName", label: "Account name", type: "text" },
  { key: "accountNumber", label: "Account number", type: "text" },
];

const storageKey = "somarchef-payment-details";

function isPaymentDetails(value: unknown): value is PaymentDetails {
  return (
    typeof value === "object" &&
    value !== null &&
    paymentDetailFields.every(
      ({ key }) => typeof (value as Record<string, unknown>)[key] === "string",
    )
  );
}

export function readPaymentDetails(): PaymentDetails {
  if (typeof window === "undefined") return { ...emptyPaymentDetails };

  const saved = window.localStorage.getItem(storageKey);
  if (!saved) return { ...emptyPaymentDetails };

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error(
      "Saved payment settings are unreadable. Please save them again from the dashboard.",
    );
  }
  if (!isPaymentDetails(parsed)) {
    throw new Error(
      "Saved payment settings are invalid. Please save them again from the dashboard.",
    );
  }
  return parsed;
}

export function savePaymentDetails(details: PaymentDetails): void {
  if (!isPaymentDetails(details)) throw new Error("Enter valid payment details.");
  window.localStorage.setItem(
    storageKey,
    JSON.stringify(
      Object.fromEntries(paymentDetailFields.map(({ key }) => [key, details[key].trim()])),
    ),
  );
}

export function hasPaymentDetails(details: PaymentDetails): boolean {
  return paymentDetailFields.every(({ key }) => details[key].trim().length > 0);
}

export function paymentDetailsForCheckout(
  details: PaymentDetails,
): { label: string; value: string }[] {
  const source = hasPaymentDetails(details) ? details : demoPaymentDetails;
  return paymentDetailFields.map(({ key, label }) => ({ label, value: source[key] }));
}
