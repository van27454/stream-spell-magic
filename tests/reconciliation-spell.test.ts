import { expect, test } from "bun:test";
import { RECONCILIATION_SPELL, SERVICES } from "../src/lib/mystic-content";

test("the reconciliation spell costs 50 US dollars", () => {
  expect(RECONCILIATION_SPELL.price).toBe(50);
  expect(RECONCILIATION_SPELL.currency).toBe("USD");
});

test("the reconciliation spell is available to book under love services", () => {
  const love = SERVICES.find((service) => service.slug === "love");
  expect(love?.offerings).toContainEqual(RECONCILIATION_SPELL);
});