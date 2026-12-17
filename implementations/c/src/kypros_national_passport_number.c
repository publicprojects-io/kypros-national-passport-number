/*
 * kypros_national_passport_number.c: the Kypros Passport Number (Kypros) validator.
 *
 * The C twin of the Rust crate kypros-national-passport-number; the public API is documented in
 * include/kypros_national_passport_number.h and
 * the contract in spec/index.md. Every helper here is static: the only visible symbols are the
 * kypros_national_passport_number_ functions declared in the header.
 */
#include "kypros_national_passport_number.h"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* The size of the stack buffer validation compacts into. A longer compact form (far longer
 * than any identifier) is built on the heap, so that the answer is the Rust crate's for every
 * input, however long. */
#define COMPACT_STACK_BUFFER 256

/* ---------------------------------------------------------------------------------------------
 * Private helpers. Each identifier library carries its own copy of the helpers it uses, so the
 * libraries share no code and have no dependencies. */

/* Writes byte c at position at of a compact form being built in out (out_size bytes), when it
 * fits with room left for the terminating NUL; otherwise does nothing. Every compact function
 * writes through emit, so a short buffer is never overrun, and returns the full length. */
static void emit(char *out, size_t out_size, size_t at, char c) {
    if (out != NULL && at + 1 < out_size) {
        out[at] = c;
    }
}

/* The identifier (length bytes) with its separators (space, dot, dash, slash) removed; nothing
 * else is touched. Writes what fits into out (see emit) and returns the full length. */
static size_t strip_separators(const char *value, size_t length, char *out, size_t out_size) {
    size_t len = 0;
    for (size_t i = 0; i < length; i++) {
        char c = value[i];
        if (c != ' ' && c != '.' && c != '-' && c != '/') {
            emit(out, out_size, len++, c);
        }
    }
    return len;
}

/* True when byte c is an ASCII digit. */
static bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

/* True when byte c is an ASCII upper-case letter. */
static bool is_upper_letter(char c) {
    return c >= 'A' && c <= 'Z';
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit. */
static bool is_digits(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i])) {
            return false;
        }
    }
    return true;
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit or upper-case letter. */
static bool is_upper_alnum(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i]) && !is_upper_letter(s[i])) {
            return false;
        }
    }
    return true;
}

/* ---------------------------------------------------------------------------------------------
 * The compact form, built into a caller's buffer. */

static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size);

/* The compact form of value (length bytes) as a NUL-terminated string of *len bytes: in buf
 * (buf_size bytes) when it fits, otherwise in a new heap block that the caller frees. NULL only
 * when that heap allocation fails. */
static char *compact_view(const char *value, size_t length, char *buf, size_t buf_size, size_t *len) {
    size_t n = compact_unchecked(value, length, buf, buf_size);
    *len = n;
    if (n < buf_size) {
        buf[n] = '\0';
        return buf;
    }
    char *heap = malloc(n + 1);
    if (heap == NULL) {
        return NULL;
    }
    (void)compact_unchecked(value, length, heap, n + 1);
    heap[n] = '\0';
    return heap;
}

/* ---------------------------------------------------------------------------------------------
 * The validator. It receives the compact form (s, n bytes; s[n] is NUL) and applies the
 * scheme's rules in order, returning the first rule broken, or KYPROS_NATIONAL_PASSPORT_NUMBER_OK
 * when every rule passes. It
 * returns exactly what the Rust crate's validator returns for the same input. */

static kypros_national_passport_number_result validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear; anything else is a Characters error.
    if (!is_upper_alnum(s, n)) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS;
    }
    // The series letter fixes the expected length: E (pre-2010) is 7 characters, K
    // (biometric) is 9. Any other first character is not a known series: Structure.
    bool ok;
    if (s[0] == 'E') {
        ok = n == 7;
    } else if (s[0] == 'K') {
        ok = n == 9;
    } else {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE;
    }
    // A known series letter with the other series' length (or any other length) is Length.
    if (!ok) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH;
    }
    // Everything after the series letter must be digits. No check digit is applied because
    // none is published.
    if (is_digits(s + 1, n - 1)) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_OK;
    }
    return KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE;
}

/* Removes separators; see the public compact function. */
static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size) {
    return strip_separators(value, length, out, out_size);
}

/* ---------------------------------------------------------------------------------------------
 * The public API. */

kypros_national_passport_number_result kypros_national_passport_number_validate(const char *value) {
    if (value == NULL) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS;
    }
    return kypros_national_passport_number_validate_n(value, strlen(value));
}

kypros_national_passport_number_result kypros_national_passport_number_validate_n(const char *value, size_t length) {
    if (value == NULL) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS;
    }
    /* Separators are removed first, then the identifier's own rules run on what remains. */
    char buf[COMPACT_STACK_BUFFER];
    size_t n;
    char *s = compact_view(value, length, buf, sizeof buf, &n);
    if (s == NULL) {
        /* Only a compact form of COMPACT_STACK_BUFFER bytes or more reaches the heap, and no
         * identifier is that long. */
        return KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH;
    }
    kypros_national_passport_number_result result = validate_compact(s, n);
    if (s != buf) {
        free(s);
    }
    return result;
}

bool kypros_national_passport_number_is_valid(const char *value) {
    return kypros_national_passport_number_validate(value) == KYPROS_NATIONAL_PASSPORT_NUMBER_OK;
}

bool kypros_national_passport_number_is_valid_n(const char *value, size_t length) {
    return kypros_national_passport_number_validate_n(value, length) == KYPROS_NATIONAL_PASSPORT_NUMBER_OK;
}

size_t kypros_national_passport_number_compact(const char *value, char *out, size_t out_size) {
    return kypros_national_passport_number_compact_n(value, value == NULL ? 0 : strlen(value), out, out_size);
}

size_t kypros_national_passport_number_compact_n(const char *value, size_t length, char *out, size_t out_size) {
    if (out == NULL) {
        out_size = 0;
    }
    size_t n = value == NULL ? 0 : compact_unchecked(value, length, out, out_size);
    if (out_size > 0) {
        out[n < out_size ? n : out_size - 1] = '\0';
    }
    return n;
}

kypros_national_passport_number_result kypros_national_passport_number_parse(const char *value, kypros_national_passport_number_value *out) {
    if (out == NULL) {
        return KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS;
    }
    out->compact[0] = '\0';
    kypros_national_passport_number_result result = kypros_national_passport_number_validate(value);
    if (result != KYPROS_NATIONAL_PASSPORT_NUMBER_OK) {
        return result;
    }
    if (kypros_national_passport_number_compact(value, out->compact, sizeof out->compact) >= sizeof out->compact) {
        /* Unreachable: no valid compact form is that long. */
        out->compact[0] = '\0';
        return KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH;
    }
    return KYPROS_NATIONAL_PASSPORT_NUMBER_OK;
}

const char *kypros_national_passport_number_describe(kypros_national_passport_number_result result) {
    switch (result) {
    case KYPROS_NATIONAL_PASSPORT_NUMBER_OK:
        return "valid";
    case KYPROS_NATIONAL_PASSPORT_NUMBER_CHARACTERS:
        return "characters that cannot appear in this identifier";
    case KYPROS_NATIONAL_PASSPORT_NUMBER_LENGTH:
        return "the wrong number of characters";
    case KYPROS_NATIONAL_PASSPORT_NUMBER_CHECKSUM:
        return "the check digit or check letter does not match";
    case KYPROS_NATIONAL_PASSPORT_NUMBER_DATE:
        return "an embedded date that is not a real calendar date";
    case KYPROS_NATIONAL_PASSPORT_NUMBER_STRUCTURE:
        return "a structural rule of the scheme is broken";
    }
    return "unknown result";
}
