import { beforeEach, describe, expect, it } from "vitest";
import {
  demoPaymentDetails,
  emptyPaymentDetails,
  hasPaymentDetails,
  paymentDetailsForCheckout,
  readPaymentDetails,
  savePaymentDetails,
} from "@/lib/payment-details";

describe("Payment details", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts with no payment details saved", () => {
    expect(readPaymentDetails()).toEqual(emptyPaymentDetails);
    expect(hasPaymentDetails(emptyPaymentDetails)).toBe(false);
  });

  it("saves configured details for checkout in this browser", () => {
    const details = {
      ...emptyPaymentDetails,
      bankName: "Somarchef Bank",
      accountName: "Somarchef",
      accountNumber: "123456789",
    };

    savePaymentDetails(details);

    expect(readPaymentDetails()).toEqual(details);
    expect(hasPaymentDetails(readPaymentDetails())).toBe(true);
  });

  it("keeps demo details until all three bank details are configured", () => {
    const incomplete = {
      ...emptyPaymentDetails,
      bankName: "Somarchef Bank",
    };

    expect(hasPaymentDetails(incomplete)).toBe(false);
    expect(paymentDetailsForCheckout(incomplete)).toEqual([
      { label: "Bank name", value: demoPaymentDetails.bankName },
      { label: "Account name", value: demoPaymentDetails.accountName },
      { label: "Account number", value: demoPaymentDetails.accountNumber },
    ]);
  });
});
