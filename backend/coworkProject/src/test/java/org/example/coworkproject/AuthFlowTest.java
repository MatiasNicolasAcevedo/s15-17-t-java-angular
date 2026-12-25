package org.example.coworkproject;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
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
        register(EMAIL).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(EMAIL))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.password").doesNotExist());

        var saved = users.findUserByEmail(EMAIL).orElseThrow();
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

        login(EMAIL, "OtraClave1!").andExpect(status().isUnauthorized());
    }

    @Test
    void weakPasswordIsRejected() throws Exception {
        mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", EMAIL, "password", "corta", "fullName", "Vera"))))
                .andExpect(status().isBadRequest());
        assertThat(users.existsByEmail(EMAIL)).isFalse();
    }

    @Test
    void protectedEndpointRejectsAnonymousRequests() throws Exception {
        mvc.perform(get("/v1/api/workspace/listOfWorkspaces")).andExpect(status().is4xxClientError());
    }

    private ResultActions register(String email) throws Exception {
        return mvc.perform(post("/v1/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", PASSWORD, "fullName", "Vera Paz"))));
    }

    private ResultActions login(String email, String password) throws Exception {
        return mvc.perform(post("/v1/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", password))));
    }
}
