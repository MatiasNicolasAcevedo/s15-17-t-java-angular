package org.example.coworkproject;

import com.jayway.jsonpath.JsonPath;
import tools.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.ApiClient;
import org.example.coworkproject.support.ApiClient.Account;
import org.example.coworkproject.support.IntegrationTest;
import org.example.coworkproject.support.Pictures;
import org.example.coworkproject.support.TestClock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
    @Autowired
    private TestClock clock;

    private ApiClient api;
    private Account admin;
    private Account vera;

    @BeforeEach
    void setUp() throws Exception {
        clock.reset();
        api = new ApiClient(mvc, json);
        admin = api.registerAdmin("admin@example.com", users);
        vera = api.register("vera@example.com");
    }

    @Test
    void userEditsAndDeletesTheirAccount() throws Exception {
        String path = "/user/getUserById/" + vera.id();

        rename("Verónica Paz").andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Verónica Paz"));
        rename("   ").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.fullName").value("Ingresá tu nombre."));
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
    void newPhotoReplacesThePreviousOne() throws Exception {
        String first = uploadPhoto();
        mvc.perform(get(first)).andExpect(status().isOk()).andExpect(content().contentType("image/png"));

        String second = uploadPhoto();
        reload();

        mvc.perform(get(second)).andExpect(status().isOk());
        mvc.perform(get(first)).andExpect(status().isNotFound());
    }

    @Test
    void anEmptyFileIsNotAPhoto() throws Exception {
        mvc.perform(multipart(PUT, "/v1/api/user/updateUser/" + vera.id()).file("profilePicture", new byte[0])
                .header("Authorization", "Bearer " + vera.token())).andExpect(status().isBadRequest());
    }

    @Test
    void deletingTheAccountFreesItsSeats() throws Exception {
        String day = "2030-01-07";
        String workspace = api.send(POST, "/workspaces", admin, Map.of("name", "Casa Roble", "city", "Córdoba",
                "address", "Calle 1", "description", "Mesas", "hourlyPrice", 100, "capacity", 1, "openDays", List.of("MONDAY"),
                "openingTime", "10:00", "closingTime", "11:00", "amenities", List.of()))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(workspace, "$.id");
        api.send(POST, "/reservations", vera, Map.of("workspaceId", id, "startTime", day + "T10:00",
                "endTime", day + "T11:00", "numberOfPeople", 1)).andExpect(status().isCreated());
        reload();

        api.delete("/user/deleteUser/" + vera.id(), vera).andExpect(status().isOk());
        reload();

        api.get("/workspaces/" + id + "/availability?date=" + day, null).andExpect(jsonPath("$[0].freeSeats").value(1));
    }

    private String uploadPhoto() throws Exception {
        String body = mvc.perform(multipart(PUT, "/v1/api/user/updateUser/" + vera.id())
                        .file("profilePicture", Pictures.of("png")).header("Authorization", "Bearer " + vera.token()))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.profilePicture");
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
