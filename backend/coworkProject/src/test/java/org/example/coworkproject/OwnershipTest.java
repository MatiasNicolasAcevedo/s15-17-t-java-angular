package org.example.coworkproject;

import tools.jackson.databind.ObjectMapper;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.ApiClient;
import org.example.coworkproject.support.ApiClient.Account;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** What someone with a normal account may not do with other people's data or with the catalog. */
@IntegrationTest
class OwnershipTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;

    private ApiClient api;
    private Account vera;
    private Account bruno;

    @BeforeEach
    void setUp() throws Exception {
        api = new ApiClient(mvc, json);
        vera = api.register("vera@example.com");
        bruno = api.register("bruno@example.com");
    }

    @Test
    void readsOnlyTheirOwnProfile() throws Exception {
        api.get("/user/getUserById/" + vera.id(), vera).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(vera.email()))
                .andExpect(jsonPath("$.role").value("USER"));
        api.get("/user/getUserById/" + bruno.id(), vera).andExpect(status().isForbidden());
        api.get("/user/listOfUsers", vera).andExpect(status().isForbidden());
    }

    @Test
    void cannotEditOrDeleteAnotherUser() throws Exception {
        mvc.perform(multipart(HttpMethod.PUT, "/v1/api/user/updateUser/" + bruno.id())
                        .file("profilePicture", new byte[0]).param("fullName", "Otra")
                        .header("Authorization", "Bearer " + vera.token()))
                .andExpect(status().isForbidden());
        api.delete("/user/deleteUser/" + bruno.id(), vera).andExpect(status().isForbidden());

        assertThat(users.findById(bruno.id())).get().extracting("fullName").isEqualTo("Vera Paz");
    }

    @Test
    void cannotChangeAnotherPassword() throws Exception {
        api.send(HttpMethod.PUT, "/user/changeUserPassword/" + bruno.id(), vera,
                        Map.of("currentPassword", ApiClient.PASSWORD, "password", "Nueva123!"))
                .andExpect(status().isForbidden());
    }

    @Test
    void needsTheCurrentPasswordToChangeIt() throws Exception {
        String path = "/user/changeUserPassword/" + vera.id();

        api.send(HttpMethod.PUT, path, vera, Map.of("password", "Nueva123!")).andExpect(status().isBadRequest());
        api.send(HttpMethod.PUT, path, vera, Map.of("currentPassword", "Equivocada1!", "password", "Nueva123!"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.currentPassword").isNotEmpty());
        api.send(HttpMethod.PUT, path, vera, Map.of("currentPassword", ApiClient.PASSWORD, "password", "Nueva123!"))
                .andExpect(status().isOk());

        var login = Map.of("email", vera.email(), "password", "Nueva123!");
        api.send(HttpMethod.POST, "/auth/login", null, login).andExpect(status().isOk());
    }

    @Test
    void cannotChangeTheCatalog() throws Exception {
        var workspace = Map.of("name", "Intruso");

        api.send(HttpMethod.POST, "/workspaces", vera, workspace).andExpect(status().isForbidden());
        api.send(HttpMethod.PUT, "/workspaces/1", vera, workspace).andExpect(status().isForbidden());
        api.delete("/workspaces/1", vera).andExpect(status().isForbidden());
        api.send(HttpMethod.PUT, "/workspaces/1/images", vera, Map.of("images", List.of())).andExpect(status().isForbidden());
        api.send(HttpMethod.PUT, "/admin/workspaces/1/visibility", vera, Map.of("hidden", true)).andExpect(status().isForbidden());
        api.get("/admin/workspaces?date=2030-01-07", vera).andExpect(status().isForbidden());
        api.get("/admin/reservations?date=2030-01-07", vera).andExpect(status().isForbidden());
        api.get("/admin/workspaces?date=2030-01-07", null).andExpect(status().isUnauthorized());
        mvc.perform(multipart("/v1/api/workspaces/1/images").file("images", new byte[]{1})
                .header("Authorization", "Bearer " + vera.token())).andExpect(status().isForbidden());
        api.send(HttpMethod.POST, "/workspaces", null, workspace).andExpect(status().isUnauthorized());
    }
}
