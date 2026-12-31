// tests/parse.test.ts
import { parse } from "../src/parse.js";

describe("parse()", () => {
  test("parses ISO 8601 string", () => {
    const result = parse("2024-05-15");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getFullYear()).toBe(2024);
  });

  test("parses compact YYYYMMDD", () => {
    const result = parse("20240515");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getFullYear()).toBe(2024);
    expect(result!.getMonth()).toBe(4); // May = 4
    expect(result!.getDate()).toBe(15);
  });

  test("parses DD-MM-YYYY", () => {
    const result = parse("15-05-2024");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getFullYear()).toBe(2024);
    expect(result!.getMonth()).toBe(4);
    expect(result!.getDate()).toBe(15);
  });

  test("parses YYYY-MM-DD", () => {
    const result = parse("2024-05-15");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getFullYear()).toBe(2024);
  });

  test.each([
    "20240515",
    "15-05-2024",
    "15/5/2024",
    "2024-05-15",
    "2024.5.15",
    "05/15/2024",
  ])("parses %s at local midnight", (input) => {
    expect(parse(input)).toEqual(new Date(2024, 4, 15));
  });

  test("keeps day-first precedence for ambiguous dates", () => {
    expect(parse("03/04/2024")).toEqual(new Date(2024, 3, 3));
  });

  test("accepts a leap day", () => {
    expect(parse("20240229")).toEqual(new Date(2024, 1, 29));
  });

  test("preserves years below 100", () => {
    expect(parse("0099-01-02")?.getFullYear()).toBe(99);
  });

  test.each(["20230229", "31-02-2024", "2024-02-30", "31/04/2024", "13-13-2024"])(
    "rejects an impossible calendar date %s",
    (input) => {
      expect(parse(input)).toBeNull();
      expect(parse(input, { fallback: "invalid" })).toBe("invalid");
    },
  );

  test("keeps the offset on ISO timestamps", () => {
    expect(parse("2024-05-15T00:00:00+04:00")?.toISOString()).toBe(
      "2024-05-14T20:00:00.000Z",
    );
  });

  test("parses +2d (2 days from now)", () => {
    const now = Date.now();
    const result = parse("+2d");
    expect(result).toBeInstanceOf(Date);
    const delta = result!.getTime() - now;
    expect(delta).toBeGreaterThan(1.9 * 86_400_000);
    expect(delta).toBeLessThan(2.1 * 86_400_000);
  });

  test("parses -1w (1 week ago)", () => {
    const now = Date.now();
    const result = parse("-1w");
    expect(result).toBeInstanceOf(Date);
    const delta = now - result!.getTime();
    expect(delta).toBeGreaterThan(0.9 * 7 * 86_400_000);
    expect(delta).toBeLessThan(1.1 * 7 * 86_400_000);
  });

  test("parses +3M (3 months from now)", () => {
    const result = parse("+3M");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getTime()).toBeGreaterThan(Date.now());
  });

  test("parses next_monday", () => {
    const result = parse("next_monday");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getDay()).toBe(1); // Monday
    expect(result!.getTime()).toBeGreaterThan(Date.now());
  });

  test("parses last_friday", () => {
    const result = parse("last_friday");
    expect(result).toBeInstanceOf(Date);
    expect(result!.getDay()).toBe(5); // Friday
    expect(result!.getTime()).toBeLessThan(Date.now());
  });

  test("parses +2h (2 hours from now)", () => {
    const now = Date.now();
    const result = parse("+2h");
    expect(result).toBeInstanceOf(Date);
    const delta = result!.getTime() - now;
    expect(delta).toBeGreaterThan(1.9 * 3_600_000);
    expect(delta).toBeLessThan(2.1 * 3_600_000);
  });

  test("returns null for unparseable string", () => {
    const result = parse("not-a-date-at-all-xyz");
    expect(result).toBeNull();
  });

  test("passes through Date objects", () => {
    const d = new Date("2024-01-01");
    const result = parse(d);
    expect(result).toEqual(d);
  });

  test("passes through number timestamps", () => {
    const ts = new Date("2024-01-01").getTime();
    const result = parse(ts);
    expect(result?.getTime()).toBe(ts);
  });
});
