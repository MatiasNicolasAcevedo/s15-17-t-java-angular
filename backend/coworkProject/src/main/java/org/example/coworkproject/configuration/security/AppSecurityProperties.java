package org.example.coworkproject.configuration.security;

import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.io.DecodingException;
import io.jsonwebtoken.security.Keys;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;

/** Security settings that change per environment. Invalid values stop the application at startup. */
@ConfigurationProperties("app.security")
public record AppSecurityProperties(String jwtSecret, Duration jwtTtl, List<String> corsAllowedOrigins) {

    private static final int MIN_SECRET_BYTES = 32;

    /** SHA-256 of the secret that was committed until T-001. It is public, so it must never sign again. */
    private static final String LEAKED_SECRET_SHA256 =
            "03d12b90871acb73742f6f1299aeb8b0a5a70374f70dc673fe3525a47760fcf8";

    public AppSecurityProperties {
        if (!StringUtils.hasText(jwtSecret)) {
            throw new IllegalArgumentException("JWT_SECRET is required. Generate one with: openssl rand -base64 32");
        }
        jwtSecret = jwtSecret.trim();
        if (LEAKED_SECRET_SHA256.equals(sha256(jwtSecret))) {
            throw new IllegalArgumentException("JWT_SECRET is the old public value. Generate a new one with: openssl rand -base64 32");
        }
        if (decode(jwtSecret).length < MIN_SECRET_BYTES) {
            throw new IllegalArgumentException("JWT_SECRET must be base64 of at least 32 bytes. Generate one with: openssl rand -base64 32");
        }
        if (jwtTtl == null || jwtTtl.isNegative() || jwtTtl.isZero()) {
            throw new IllegalArgumentException("JWT_TTL must be a positive duration, for example 12h");
        }
        corsAllowedOrigins = corsAllowedOrigins == null ? List.of() : List.copyOf(corsAllowedOrigins);
        if (corsAllowedOrigins.stream().anyMatch(origin -> origin.contains("*"))) {
            throw new IllegalArgumentException("CORS_ALLOWED_ORIGINS must list exact origins, without *");
        }
    }

    public SecretKey signingKey() {
        return Keys.hmacShaKeyFor(decode(jwtSecret));
    }

    /** Keeps the secret out of logs. */
    @Override
    public String toString() {
        return "AppSecurityProperties[jwtTtl=" + jwtTtl + ", corsAllowedOrigins=" + corsAllowedOrigins + "]";
    }

    private static byte[] decode(String secret) {
        try {
            return Decoders.BASE64.decode(secret);
        } catch (DecodingException e) {
            throw new IllegalArgumentException("JWT_SECRET is not valid base64. Generate one with: openssl rand -base64 32");
        }
    }

    private static String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
