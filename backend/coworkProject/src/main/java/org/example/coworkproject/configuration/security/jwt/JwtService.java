package org.example.coworkproject.configuration.security.jwt;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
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
                .setSubject(String.valueOf(user.getId_user()))
                .setIssuedAt(new Date(now))
                .setExpiration(new Date(now + properties.jwtTtl().toMillis()))
                .signWith(properties.signingKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /** Fails with a JwtException if the signature is not ours or the token has expired. */
    public long getUserId(String token) {
        return Long.parseLong(Jwts.parserBuilder()
                .setSigningKey(properties.signingKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject());
    }
}
