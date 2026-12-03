/**
 * # Kypros Passport Number — Kypros
 *
 * Validate the Kypros Passport Number of Kypros (Αριθμός Διαβατηρίου / Pasaport Numarası).
 *
 * Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g.
 * E123456); biometric passports issued after that date use the letter 'K' followed by eight digits
 * (e.g. K12345678).
 *
 * **Where to find it:** Kypros passport issued by the Civil Registry Department of the Ministry of
 * the Interior.
 *
 * | | |
 * |---|---|
 * | Country | Kypros (Κύπρος / Kıbrıs), ISO 3166 code `CY` |
 * | Identifier | Kypros Passport Number |
 * | Native name | Αριθμός Διαβατηρίου / Pasaport Numarası |
 * | Check digit | none published; format rules only |
 *
 * ## Format
 *
 * passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric
 * passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).
 *
 * ## Validation rules
 *
 * An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and
 * eight digits. No check digit is published.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Length"`: too few or too many characters once separators are removed.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, KyprosNationalPassportNumber } from "@publicprojects/kypros-national-passport-number-with-javascript";
 *
 * validate("K12345678"); // { valid: true }
 * KyprosNationalPassportNumber.parse("K12345678").value; // "K12345678"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `kypros-national-passport-number`: same
 * rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link KyprosNationalPassportNumber.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a Kypros Passport Number (Kypros): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("K12345678"); // { valid: true }
 * validate("§12345678"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("K12345678"); // "K12345678"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A Kypros Passport Number (Kypros) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link KyprosNationalPassportNumber.parse} or {@link KyprosNationalPassportNumber.tryParse}.
 */
export declare class KyprosNationalPassportNumber {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): KyprosNationalPassportNumber;
    /**
     * Like {@link KyprosNationalPassportNumber.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): KyprosNationalPassportNumber | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}
