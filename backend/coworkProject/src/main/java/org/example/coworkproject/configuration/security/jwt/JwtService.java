package org.example.coworkproject.configuration.security.jwt;

import io.jsonwebtoken.Jwts;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.configuration.security.AppSecurityProperties;
import org.example.coworkproject.entity.UserEntity;
import org.springframework.stereotype.Service;

import java.util.Date;

/** The subject is the id, not the email: a new account with a reused email must not inherit old sessions. */
@Service
@RequiredArgsConstructor
public class JwtService {

    private final AppSecurityProperties properties;

    public String generateToken(UserEntity user) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(new Date(now))
                .expiration(new Date(now + properties.jwtTtl().toMillis()))
                .signWith(properties.signingKey(), Jwts.SIG.HS256)
                .compact();
    }

    /** Fails with a JwtException if the signature is not ours or the token has expired. */
    public long getUserId(String token) {
        return Long.parseLong(Jwts.parser()
                .verifyWith(properties.signingKey())
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject());
    }
}
