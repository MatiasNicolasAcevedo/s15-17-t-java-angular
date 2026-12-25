package org.example.coworkproject;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class SecurityConfigurationTest {

    private static final String LEAKED_SECRET = "ddb18c3dbef4e93db411edd7cae1984dec70dbda429080382f2a9324f8974851";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private UserRepository users;

    @Test
    void tokenSignedWithTheLeakedSecretIsRejected() {
        var user = users.save(UserEntity.builder().email("vera@example.com").password("x").fullName("Vera").build());
        String forged = Jwts.builder().setSubject(user.getEmail())
                .setExpiration(new Date(System.currentTimeMillis() + 60_000))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(LEAKED_SECRET)), SignatureAlgorithm.HS256)
                .compact();

        // Until T-003 the filter lets the exception out instead of answering 401
        Throwable rejection = catchThrowable(() -> mvc.perform(
                get("/v1/api/user/listOfUsers").header("Authorization", "Bearer " + forged)));

        assertThat(rejection).isInstanceOf(io.jsonwebtoken.security.SignatureException.class);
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
