<?php

declare(strict_types=1);

namespace PublicProjects\KyprosNationalPassportNumber\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\KyprosNationalPassportNumber\ErrorKind;
use PublicProjects\KyprosNationalPassportNumber\IdentifierException;
use PublicProjects\KyprosNationalPassportNumber\KyprosNationalPassportNumber;

final class KyprosNationalPassportNumberTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['K12345678', null],
            ['E123456', null],
            ['E12345678', ErrorKind::Length],
            ['X1234567', ErrorKind::Structure],
            ['§12345678', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, KyprosNationalPassportNumber::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('K12345678', null);
        self::assertTrue(KyprosNationalPassportNumber::isValid('K12345678'));
        $id = KyprosNationalPassportNumber::parse('K12345678');
        self::assertSame(KyprosNationalPassportNumber::compact('K12345678'), $id->value());
        self::assertSame('K12345678', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = KyprosNationalPassportNumber::tryParse('K12345678');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(KyprosNationalPassportNumber::parse(KyprosNationalPassportNumber::compact('K12345678'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"K12345678"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, KyprosNationalPassportNumber::isValid($value));
        if ($expected === null) {
            self::assertSame(KyprosNationalPassportNumber::compact($value), KyprosNationalPassportNumber::parse($value)->value());
        } else {
            try {
                KyprosNationalPassportNumber::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(KyprosNationalPassportNumber::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = KyprosNationalPassportNumber::compact($value);
        self::assertSame($once, KyprosNationalPassportNumber::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', 'K12345678', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = KyprosNationalPassportNumber::validate($value);
            self::assertSame($result === null, KyprosNationalPassportNumber::isValid($value));
            $once = KyprosNationalPassportNumber::compact($value);
            self::assertSame($once, KyprosNationalPassportNumber::compact($once));
            self::assertSame($result, KyprosNationalPassportNumber::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§12345678', ErrorKind::Characters);
        try {
            KyprosNationalPassportNumber::parse('§12345678');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testAcceptsBothGenerations(): void
    {
        // An older E-series passport number of seven characters.
        $this->expect('E123456', null);
        // An E-series number with the K-series length is rejected on length.
        $this->expect('E12345678', ErrorKind::Length);
        // X is not a passport series letter.
        $this->expect('X1234567', ErrorKind::Structure);
    }
}
