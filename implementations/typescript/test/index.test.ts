import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, KyprosNationalPassportNumber, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["K12345678", { valid: true }],
    ["E123456", { valid: true }],
    ["E12345678", { valid: false, error: "Length" }],
    ["X1234567", { valid: false, error: "Structure" }],
    ["§12345678", { valid: false, error: "Characters" }],
];

describe("@publicprojects/kypros-national-passport-number-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("K12345678")).toEqual({ valid: true });
        expect(isValid("K12345678")).toBe(true);
        const id = KyprosNationalPassportNumber.parse("K12345678");
        expect(id.value).toBe(compact("K12345678"));
        expect(id.value).toBe("K12345678");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(KyprosNationalPassportNumber.tryParse("K12345678")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(KyprosNationalPassportNumber.parse(compact("K12345678")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(KyprosNationalPassportNumber.parse(value).value).toBe(compact(value));
        } else {
            expect(() => KyprosNationalPassportNumber.parse(value)).toThrow(IdentifierError);
            try {
                KyprosNationalPassportNumber.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(KyprosNationalPassportNumber.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."K12345678"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "K12345678")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§12345678");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => KyprosNationalPassportNumber.parse("§12345678")).toThrow(IdentifierError);
        try {
            KyprosNationalPassportNumber.parse("§12345678");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(KyprosNationalPassportNumber.tryParse("§12345678")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => KyprosNationalPassportNumber.parse(undefined as unknown as string)).toThrow(/^KyprosNationalPassportNumber\.parse:/);
        expect(() => KyprosNationalPassportNumber.tryParse(undefined as unknown as string)).toThrow(/^KyprosNationalPassportNumber\.tryParse:/);
    });
});

describe("@publicprojects/kypros-national-passport-number-with-typescript: scheme-specific cases", () => {
    test("accepts both generations", () => {
        // An older E-series passport number of seven characters.
        expect(validate("E123456")).toEqual({ valid: true });
        // An E-series number with the K-series length is rejected on length.
        expect(validate("E12345678")).toEqual({ valid: false, error: "Length" });
        // X is not a passport series letter.
        expect(validate("X1234567")).toEqual({ valid: false, error: "Structure" });
    });
});
