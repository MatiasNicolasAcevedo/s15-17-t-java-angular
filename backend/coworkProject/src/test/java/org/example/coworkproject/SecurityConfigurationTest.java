package org.example.coworkproject;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.example.coworkproject.configuration.security.AppSecurityProperties;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import javax.crypto.SecretKey;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class SecurityConfigurationTest {

    private static final String LEAKED_SECRET = "ddb18c3dbef4e93db411edd7cae1984dec70dbda429080382f2a9324f8974851";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private UserRepository users;
    @Autowired
    private AppSecurityProperties properties;

    @Test
    void onlyAcceptsItsOwnTokensOfExistingUsers() throws Exception {
        var user = users.save(UserEntity.builder().email("vera@example.com").password("x").fullName("Vera").build());
        long id = user.getId();
        var ownKey = properties.signingKey();
        var leakedKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(LEAKED_SECRET));

        open(token(id, ownKey, 60_000)).andExpect(status().isOk());

        open(token(id, leakedKey, 60_000)).andExpect(status().isUnauthorized());
        open(token(id, ownKey, -1)).andExpect(status().isUnauthorized());
        open("no-es-un-token").andExpect(status().isUnauthorized());
        users.delete(user);
        users.flush();
        open(token(id, ownKey, 60_000)).andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").isNotEmpty());
    }

    private ResultActions open(String token) throws Exception {
        return mvc.perform(get("/v1/api/reservations/mine").header("Authorization", "Bearer " + token));
    }

    private static String token(long userId, SecretKey key, long expiresInMillis) {
        return Jwts.builder().subject(String.valueOf(userId))
                .expiration(new Date(System.currentTimeMillis() + expiresInMillis))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }

    @Test
    void onlyReadsJson() throws Exception {
        mvc.perform(post("/v1/api/auth/login").contentType("application/yaml").content("email: a@example.com\npassword: x"))
                .andExpect(status().isUnsupportedMediaType());
    }

    /** Without the header the browser hides the 401, and the app cannot tell that the session expired. */
    @Test
    void theAppCanReadThatTheSessionExpired() throws Exception {
        mvc.perform(get("/v1/api/reservations/mine").header("Origin", "https://app.example")
                        .header("Authorization", "Bearer expired"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://app.example"));
    }

    @Test
    void onlyConfiguredOriginsMayCallTheApi() throws Exception {
        mvc.perform(options("/v1/api/auth/login").header("Origin", "https://app.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://app.example"));

        mvc.perform(options("/v1/api/auth/login").header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void apiDocsAreOffUnlessEnabled() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().is4xxClientError());
    }
}
