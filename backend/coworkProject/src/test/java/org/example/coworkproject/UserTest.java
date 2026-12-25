package org.example.coworkproject;

import tools.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.ApiClient;
import org.example.coworkproject.support.ApiClient.Account;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** What each person and an administrator do with the accounts. */
@IntegrationTest
class UserTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;
    @Autowired
    private EntityManager entities;

    private ApiClient api;
    private Account admin;
    private Account vera;

    @BeforeEach
    void setUp() throws Exception {
        api = new ApiClient(mvc, json);
        admin = api.registerAdmin("admin@example.com", users);
        vera = api.register("vera@example.com");
    }

    @Test
    void userEditsAndDeletesTheirAccount() throws Exception {
        String path = "/user/getUserById/" + vera.id();

        rename("Verónica Paz").andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Verónica Paz"));
        rename("<b>").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.fullName").isNotEmpty());
        api.get(path, admin).andExpect(jsonPath("$.fullName").value("Verónica Paz"))
                .andExpect(jsonPath("$.password").doesNotExist());
        api.get("/user/listOfUsers", admin).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].password").doesNotExist());

        api.delete("/user/deleteUser/" + vera.id(), vera).andExpect(status().isOk());
        reload();
        api.get(path, admin).andExpect(status().isNotFound());
        api.get(path, vera).andExpect(status().isUnauthorized());
    }

    @Test
    void frameworkErrorsUseTheSameFormat() throws Exception {
        api.send(POST, "/auth/login", null, "{roto").andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("Revisá los datos ingresados."));
        api.get("/no-existe", vera).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("No encontramos lo que buscás."));
        api.get("/user/getUserById/abc", admin).andExpect(status().isBadRequest());
    }

    private ResultActions rename(String fullName) throws Exception {
        return mvc.perform(multipart(PUT, "/v1/api/user/updateUser/" + vera.id()).param("fullName", fullName)
                .header("Authorization", "Bearer " + vera.token()));
    }

    /** The test shares its transaction with the requests: this makes the next one read from the database. */
    private void reload() {
        entities.flush();
        entities.clear();
    }
}
