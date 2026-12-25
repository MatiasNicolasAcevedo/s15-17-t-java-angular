package org.example.coworkproject;

import tools.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@IntegrationTest
class AuthFlowTest {

    private static final String EMAIL = "vera@example.com";
    private static final String PASSWORD = "Secreta1!";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;
    @Autowired
    private PasswordEncoder encoder;

    @Test
    void registerStoresTheUserWithAHashedPassword() throws Exception {
        register(EMAIL).andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(EMAIL))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.password").doesNotExist());

        var saved = users.findUserByEmailIgnoreCase(EMAIL).orElseThrow();
        assertThat(saved.getPassword()).isNotEqualTo(PASSWORD);
        assertThat(encoder.matches(PASSWORD, saved.getPassword())).isTrue();
    }

    @Test
    void loginTokenOpensAProtectedEndpoint() throws Exception {
        register(EMAIL);

        String body = login(EMAIL, PASSWORD).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(body, "$.token");
        Integer id = JsonPath.read(body, "$.id_user");

        mvc.perform(get("/v1/api/user/getUserById/{id}", id).header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(EMAIL));
    }

    @Test
    void wrongPasswordIsUnauthorized() throws Exception {
        register(EMAIL);

        String wrongPassword = login(EMAIL, "OtraClave1!").andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();
        String unknownEmail = login("nadie@example.com", PASSWORD).andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();

        // The answer must not tell which emails have an account
        assertThat(unknownEmail).isEqualTo(wrongPassword);
    }

    @Test
    void passwordTooLongForBCryptAnswersTheSame() throws Exception {
        register(EMAIL);
        String tooLong = "a".repeat(80);

        String unknownEmail = login("nadie@example.com", tooLong).andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();
        String knownEmail = login(EMAIL, tooLong).andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();

        assertThat(unknownEmail).isEqualTo(knownEmail);
    }

    @Test
    void emailIsUniqueWhateverItsCase() throws Exception {
        register(EMAIL);

        register("Vera@Example.com").andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Ya hay una cuenta con ese email."));
        login("VERA@example.com", PASSWORD).andExpect(status().isOk());

        // Two sign-ups at the same time pass the check above: the database has the last word
        var duplicate = UserEntity.builder().email("VERA@example.com").password("x").fullName("Otra").build();
        assertThatThrownBy(() -> users.saveAndFlush(duplicate)).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void acceptsNamesWithAccents() throws Exception {
        for (String name : List.of("Íñigo Muñoz", "Zoë O'Brien", "Ana-María Güemes")) {
            register("p" + name.hashCode() + "@example.com", name).andExpect(status().isCreated())
                    .andExpect(jsonPath("$.fullName").value(name));
        }
        register("otro@example.com", "<b>Vera</b>").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.fullName").isNotEmpty());
    }

    @Test
    void weakPasswordIsRejected() throws Exception {
        mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", EMAIL, "password", "corta", "fullName", "Vera"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").isNotEmpty())
                .andExpect(jsonPath("$.errors.email").doesNotExist());
        assertThat(users.existsByEmailIgnoreCase(EMAIL)).isFalse();
    }

    @Test
    void controlCharactersInTheEmailAreRejected() throws Exception {
        register("vera\u0000@example.com").andExpect(status().isBadRequest());
        login("vera\u0000@example.com", PASSWORD).andExpect(status().isBadRequest());
    }

    @Test
    void protectedEndpointRejectsAnonymousRequests() throws Exception {
        mvc.perform(get("/v1/api/reservations/mine")).andExpect(status().isUnauthorized());
    }

    private ResultActions register(String email) throws Exception {
        return register(email, "Vera Paz");
    }

    private ResultActions register(String email, String fullName) throws Exception {
        return mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", PASSWORD, "fullName", fullName))));
    }

    private ResultActions login(String email, String password) throws Exception {
        return mvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", password))));
    }
}
