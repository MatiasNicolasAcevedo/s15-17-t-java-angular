package org.example.coworkproject.configuration.security;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AppSecurityPropertiesTest {

    private static final String SECRET = "dGVzdC1vbmx5LXNlY3JldC10ZXN0LW9ubHktc2VjcmV0LTEyMw==";
    private static final Duration TTL = Duration.ofHours(1);

    @ParameterizedTest
    @NullSource
    @ValueSource(strings = {
            "", "  ",
            "c2hvcnQ=",
            "esto no es base64 pero es bastante largo, más de 32",
            // the value committed until T-001, public in the git history
            "ddb18c3dbef4e93db411edd7cae1984dec70dbda429080382f2a9324f8974851"
    })
    void rejectsUnsafeSecrets(String secret) {
        assertThatThrownBy(() -> new AppSecurityProperties(secret, TTL, List.of()))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("JWT_SECRET");
    }

    @Test
    void rejectsWildcardOrigins() {
        assertThatThrownBy(() -> new AppSecurityProperties(SECRET, TTL, List.of("*")))
                .hasMessageContaining("CORS_ALLOWED_ORIGINS");
    }

    @Test
    void rejectsSessionsThatNeverStart() {
        assertThatThrownBy(() -> new AppSecurityProperties(SECRET, Duration.ZERO, List.of()))
                .hasMessageContaining("JWT_TTL");
    }

    @Test
    void doesNotPrintTheSecret() {
        assertThat(new AppSecurityProperties(SECRET, TTL, List.of()).toString()).doesNotContain(SECRET);
    }
}
