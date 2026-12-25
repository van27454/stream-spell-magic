import { expect, test } from "bun:test";
import { isTrc20Network, validCryptoTransaction, normalizeCryptoTransaction, canApproveCryptoPurchase } from "../src/lib/crypto-transactions";

test("TRC-20 requires exactly 64 hexadecimal characters", () => {
  expect(validCryptoTransaction("a1".repeat(32), "TRC-20")).toBe(true);
  for (const tx of ["", "a".repeat(63), "a".repeat(65), "g".repeat(64), "0x" + "a".repeat(64), "https://tronscan.org/#/transaction/" + "a".repeat(64), "TSThbFbqfViVxNSg9cnQ6taqSghH8p6kyc", "a".repeat(31) + " " + "a".repeat(32)]) {
    expect(validCryptoTransaction(tx, "TRC-20")).toBe(false);
  }
});

test("TRC20 aliases use the same strict validation", () => {
  for (const network of ["TRC-20", "trc20", "TRC 20", " TRC-20 "]) {
    expect(isTrc20Network(network)).toBe(true);
    expect(validCryptoTransaction("invalid-transaction", network)).toBe(false);
  }
});

test("TRC-20 trims outside whitespace and normalizes hex case", () => {
  expect(validCryptoTransaction("  " + "AB".repeat(32) + "  ", "TRC20")).toBe(true);
  expect(normalizeCryptoTransaction("  " + "AB".repeat(32) + "  ", "TRC20")).toBe("ab".repeat(32));
});

test("other networks keep existing transaction limits", () => {
  expect(validCryptoTransaction("x".repeat(10), "Other")).toBe(true);
  expect(validCryptoTransaction("x".repeat(9), "Other")).toBe(false);
  expect(validCryptoTransaction("x".repeat(201), "Other")).toBe(false);
});

test("approval requires both valid format and owner transfer confirmation", () => {
  expect(canApproveCryptoPurchase("a".repeat(64), "TRC-20", false)).toBe(false);
  expect(canApproveCryptoPurchase("invalid", "TRC-20", true)).toBe(false);
  expect(canApproveCryptoPurchase("a".repeat(64), "TRC-20", true)).toBe(true);
});