<?php

declare(strict_types=1);

namespace PublicProjects\SriLankaNationalIdentityCard\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\SriLankaNationalIdentityCard\ErrorKind;
use PublicProjects\SriLankaNationalIdentityCard\IdentifierException;
use PublicProjects\SriLankaNationalIdentityCard\SriLankaNationalIdentityCard;

final class SriLankaNationalIdentityCardTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['742192757V', null],
            ['197419202757', null],
            ['743992757V', ErrorKind::Date],
            ['742192757Q', ErrorKind::Structure],
            ['742192757', ErrorKind::Length],
            ['§42192757V', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, SriLankaNationalIdentityCard::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('742192757V', null);
        self::assertTrue(SriLankaNationalIdentityCard::isValid('742192757V'));
        $id = SriLankaNationalIdentityCard::parse('742192757V');
        self::assertSame(SriLankaNationalIdentityCard::compact('742192757V'), $id->value());
        self::assertSame('742192757V', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = SriLankaNationalIdentityCard::tryParse('742192757V');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(SriLankaNationalIdentityCard::parse(SriLankaNationalIdentityCard::compact('742192757V'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"742192757V"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, SriLankaNationalIdentityCard::isValid($value));
        if ($expected === null) {
            self::assertSame(SriLankaNationalIdentityCard::compact($value), SriLankaNationalIdentityCard::parse($value)->value());
        } else {
            try {
                SriLankaNationalIdentityCard::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(SriLankaNationalIdentityCard::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = SriLankaNationalIdentityCard::compact($value);
        self::assertSame($once, SriLankaNationalIdentityCard::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '742192757V', -1, PREG_SPLIT_NO_EMPTY);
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
            $result = SriLankaNationalIdentityCard::validate($value);
            self::assertSame($result === null, SriLankaNationalIdentityCard::isValid($value));
            $once = SriLankaNationalIdentityCard::compact($value);
            self::assertSame($once, SriLankaNationalIdentityCard::compact($once));
            self::assertSame($result, SriLankaNationalIdentityCard::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§42192757V', ErrorKind::Characters);
        try {
            SriLankaNationalIdentityCard::parse('§42192757V');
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

    public function testAcceptsBothForms(): void
    {
        // The twelve-digit form issued since 2016.
        $this->expect('197419202757', null);
        // Day 399 falls between the male and female ranges.
        $this->expect('743992757V', ErrorKind::Date);
        // The old form must end in V or X.
        $this->expect('742192757Q', ErrorKind::Structure);
    }

    public function testCoversWorkedCases(): void
    {
        $this->expect('742192757', ErrorKind::Length);
    }
}
