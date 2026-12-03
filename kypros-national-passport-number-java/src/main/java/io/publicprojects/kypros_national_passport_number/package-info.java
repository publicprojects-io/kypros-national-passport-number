/**
 * Validate the Kypros Passport Number of Kypros (Αριθμός Διαβατηρίου / Pasaport Numarası).
 *
 * <p>Passports issued before 13 December 2010 use the letter 'E' followed by six digits (e.g.
 * E123456); biometric passports issued after that date use the letter 'K' followed by eight digits
 * (e.g. K12345678).
 *
 * <p>An older passport (before 13 December 2010) is E and six digits; a biometric passport is K and
 * eight digits. No check digit is published.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#STRUCTURE}: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code kypros-national-passport-number}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.kypros_national_passport_number;
