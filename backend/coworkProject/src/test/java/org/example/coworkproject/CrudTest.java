package org.example.coworkproject;

import tools.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import org.example.coworkproject.helper.CloudinaryHelper;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.support.ApiClient;
import org.example.coworkproject.support.ApiClient.Account;
import org.example.coworkproject.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Create, read and delete each thing over HTTP, and the error of each rule. */
@IntegrationTest
class CrudTest {

    private static final Map<String, Object> WORKSPACE = Map.of("workspaceName", "Casa Roble", "address", "Gorriti 100",
            "pricePerHour", 3500, "capacity", 4, "description", "Patio", "openingTime", "08:00", "closingTime", "20:00",
            "openDays", List.of("MONDAY", "TUESDAY"));

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;
    @Autowired
    private EntityManager entities;
    @MockitoBean
    private CloudinaryHelper storage;

    private ApiClient api;
    private Account admin;
    private Account vera;
    private Account bruno;

    @BeforeEach
    void setUp() throws Exception {
        api = new ApiClient(mvc, json);
        admin = api.registerAdmin("admin@example.com", users);
        vera = api.register("vera@example.com");
        bruno = api.register("bruno@example.com");
    }

    @Test
    void userEditsAndDeletesTheirAccount() throws Exception {
        String path = "/user/getUserById/" + vera.id();

        rename("Verónica Paz").andExpect(status().isOk()).andExpect(jsonPath("$.fullName").value("Verónica Paz"));
        rename("<b>").andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.fullName").isNotEmpty());
        api.get(path, admin).andExpect(jsonPath("$.fullName").value("Verónica Paz"))
                .andExpect(jsonPath("$.password").doesNotExist());
        api.get("/user/listOfUsers", admin).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].password").doesNotExist());

        api.delete("/user/deleteUser/" + vera.id(), vera).andExpect(status().isOk());
        reload();
        api.get(path, admin).andExpect(status().isNotFound());
        api.get(path, vera).andExpect(status().isUnauthorized());
    }

    @Test
    void adminManagesTheCatalog() throws Exception {
        int workspace = createWorkspace();
        int quality = id(api.send(POST, "/qualities/createQuality", admin, Map.of("qualityName", "Wifi", "active", true))
                .andExpect(status().isCreated()), "$.id_quality");
        reload();

        api.send(POST, "/workspace/addQualityToWorkspace/" + workspace + "/" + quality, admin, null).andExpect(status().isOk());
        reload();
        api.get("/workspace/getQualitiesByWorkspace/" + workspace, vera).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].qualityName").value("Wifi"));

        // Deleting a service must leave the spaces that offer it
        api.delete("/qualities/deleteQuality/" + quality, admin).andExpect(status().isOk());
        reload();
        api.get("/qualities/listOfQualities", vera).andExpect(jsonPath("$", hasSize(0)));
        api.get("/workspace/getWorkspaceById/" + workspace, vera).andExpect(status().isOk())
                .andExpect(jsonPath("$.workspaceName").value("Casa Roble"));

        api.delete("/workspace/deleteWorkspace/" + workspace, admin).andExpect(status().isOk());
        reload();
        api.get("/workspace/getWorkspaceById/" + workspace, vera).andExpect(status().isNotFound())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").value("No encontramos ese espacio."));
        api.get("/workspace/listOfWorkspaces", vera).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void anInvalidImageIsABadRequest() throws Exception {
        mvc.perform(multipart("/v1/api/workspace/addMainImage/" + createWorkspace())
                        .file("mainImage", "no es una imagen".getBytes())
                        .header("Authorization", "Bearer " + admin.token()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("La imagen tiene que ser JPEG o PNG."));
    }

    @Test
    void onlyItsOwnerCancelsAReservation() throws Exception {
        int workspace = createWorkspace();
        int id = id(reserve(workspace, "10:00", "12:00", 2).andExpect(status().isCreated())
                .andExpect(jsonPath("$.price").value(7000))
                .andExpect(jsonPath("$.user").doesNotExist()), "$.id_reservation");
        reload();
        String read = "/reservation/getReservationByid/" + id;
        String cancel = "/reservation/deleteReservation/" + id;

        api.get(read, vera).andExpect(status().isOk()).andExpect(jsonPath("$.numberOfPeople").value(2));
        api.get(read, admin).andExpect(status().isOk());
        api.get(read, bruno).andExpect(status().isForbidden());
        api.get("/reservation/listOfReservations", admin).andExpect(jsonPath("$", hasSize(1)));

        api.delete(cancel, bruno).andExpect(status().isForbidden());
        api.delete(cancel, admin).andExpect(status().isForbidden());
        api.delete(cancel, vera).andExpect(status().isOk());
        reload();
        api.get("/reservation/getReservationsByUser/" + vera.id(), vera).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
        api.get(read, vera).andExpect(status().isNotFound());
    }

    @Test
    void explainsWhyAReservationIsRejected() throws Exception {
        int workspace = createWorkspace();

        reserve(workspace, "10:00", "12:00", 3).andExpect(status().isCreated());
        reserve(workspace, "11:00", "13:00", 2).andExpect(status().isConflict());
        reserve(workspace, "13:00", "12:30", 1).andExpect(status().isBadRequest());
        reserve(workspace, "06:00", "09:00", 1).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("El espacio está cerrado en ese horario."));
        reserve(workspace, "10:00", "12:00", 0).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.numberOfPeople").isNotEmpty());
        api.send(POST, "/reservation/createReservation/" + workspace + "/" + vera.id(), vera, "{\"numberOfPeople\":null}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.numberOfPeople").isNotEmpty())
                .andExpect(jsonPath("$.errors.startTime").isNotEmpty());
        reserve(999_999, "10:00", "12:00", 1).andExpect(status().isNotFound());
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

    private int createWorkspace() throws Exception {
        int id = id(api.send(POST, "/workspace/createWorkspace", admin, WORKSPACE).andExpect(status().isCreated()), "$.id_workspace");
        reload();
        return id;
    }

    /** 2030-01-07 is a Monday. */
    private ResultActions reserve(int workspace, String from, String to, int people) throws Exception {
        return api.send(POST, "/reservation/createReservation/" + workspace + "/" + vera.id(), vera,
                Map.of("startTime", "2030-01-07T" + from, "endTime", "2030-01-07T" + to, "numberOfPeople", people));
    }

    /** The test shares its transaction with the requests: this makes the next one read from the database. */
    private void reload() {
        entities.flush();
        entities.clear();
    }

    private static int id(ResultActions result, String path) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), path);
    }
}
