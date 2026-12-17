// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.sri_lanka_national_identity_card;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class SriLankaNationalIdentityCardReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    void tutorial1() {
        String typed = "742192757V";
        if (SriLankaNationalIdentityCard.validate(typed).isEmpty()) {
            // Accept the value.
        }
        assertTrue(SriLankaNationalIdentityCard.isValid(typed));
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    void tutorial2() {
        java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
                case CHARACTERS -> "This number contains characters that are not allowed.";
                case LENGTH -> "This number has the wrong number of characters.";
                case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
                case DATE -> "The date of birth in this number is not a real date.";
                case STRUCTURE -> "This number does not follow the issuing rules.";
        };

        Optional<ErrorKind> error = SriLankaNationalIdentityCard.validate("\u00a742192757V");
        assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
    }

    /** README: 3. Keep the validated value */
    @Test
    void tutorial3() {
        SriLankaNationalIdentityCard id = SriLankaNationalIdentityCard.parse("742192757V");
        assertEquals("742192757V", id.value());
        assertEquals("stored 10 characters", "stored " + id.value().length() + " characters");
    }

    /** README: 4. Normalize before storing */
    @Test
    void tutorial4() {
        assertEquals("742192757V", SriLankaNationalIdentityCard.compact("742192757V"));
    }

    /** README: 5. Check many values at once */
    @Test
    void tutorial5() {
        List<String> inputs = List.of("742192757V", "\u00a742192757V", "");
        List<String> accepted = inputs.stream().filter(SriLankaNationalIdentityCard::isValid).toList();
        assertEquals(List.of("742192757V"), accepted);

        long problems = inputs.stream().map(SriLankaNationalIdentityCard::validate).filter(Optional::isPresent).count();
        assertEquals(2, problems);
    }

    /** README: 6. Catch an invalid value */
    @Test
    void tutorial6() {
        IdentifierException thrown = assertThrows(IdentifierException.class, () -> SriLankaNationalIdentityCard.parse("\u00a742192757V"));
        assertEquals(ErrorKind.CHARACTERS, thrown.kind());
        assertTrue(SriLankaNationalIdentityCard.tryParse("\u00a742192757V").isEmpty());
    }
}
