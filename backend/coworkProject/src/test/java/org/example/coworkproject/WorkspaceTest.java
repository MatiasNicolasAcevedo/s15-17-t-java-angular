package org.example.coworkproject;

import com.jayway.jsonpath.JsonPath;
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
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The catalog: searching is for everyone, writing only for ADMIN. It is Monday 2030-01-07, 09:10. */
@IntegrationTest
class WorkspaceTest {

    private static final String MONDAY = "2030-01-07";
    private static final String SUNDAY = "2030-01-13";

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
    private int roble;

    @BeforeEach
    void setUp() throws Exception {
        clock.reset();
        api = new ApiClient(mvc, json);
        admin = api.registerAdmin("admin@example.com", users);
        vera = api.register("vera@example.com");
        roble = create(workspace("Casa Roble", "Córdoba", 3200, 4, List.of("MONDAY", "TUESDAY"), List.of("WIFI", "PATIO")));
        create(workspace("Altillo Cedro", "Rosario", 2900, 6, List.of("MONDAY"), List.of("WIFI")));
        create(workspace("Puerto 100% Pino", "Rosario", 5000, 20, List.of("MONDAY", "SUNDAY"), List.of("WIFI", "PATIO", "PARKING")));
        reload();
    }

    @Test
    void withoutFiltersListsEverythingByName() throws Exception {
        search(Map.of(), "Altillo Cedro", "Casa Roble", "Puerto 100% Pino");
        api.get("/workspaces/cities", null).andExpect(status().isOk()).andExpect(jsonPath("$", contains("Córdoba", "Rosario")));
    }

    @Test
    void filtersByCityWithoutMindingAccents() throws Exception {
        search(Map.of("city", "cordoba"), "Casa Roble");
        search(Map.of("city", "ROSARIO"), "Altillo Cedro", "Puerto 100% Pino");
        search(Map.of("city", "Cór"));
    }

    @Test
    void filtersByText() throws Exception {
        search(Map.of("q", "roble"), "Casa Roble");
        search(Map.of("q", "MÉSAS largas"), "Altillo Cedro", "Casa Roble", "Puerto 100% Pino");
        search(Map.of("q", "0%"), "Puerto 100% Pino");
        search(Map.of("q", "_"));
        search(Map.of("q", "\\"));
    }

    @Test
    void filtersByAmenitiesAskingForAllOfThem() throws Exception {
        search(Map.of("amenities", "PATIO"), "Casa Roble", "Puerto 100% Pino");
        search(Map.of("amenities", "PATIO,PARKING"), "Puerto 100% Pino");
    }

    @Test
    void filtersByPrice() throws Exception {
        search(Map.of("maxPrice", "3200"), "Altillo Cedro", "Casa Roble");
    }

    @Test
    void filtersByPeopleEvenWithoutADay() throws Exception {
        search(Map.of("people", "5"), "Altillo Cedro", "Puerto 100% Pino");
    }

    @Test
    void filtersByDayAndFreeSeats() throws Exception {
        search(Map.of("date", SUNDAY), "Puerto 100% Pino");
        search(Map.of("date", MONDAY, "people", "2"), "Altillo Cedro", "Casa Roble", "Puerto 100% Pino");

        // Only 17:30 to 18:00 stays free in Casa Roble: less than the shortest reservation
        reserve("10:00", "17:30", 3);
        search(Map.of("date", MONDAY, "people", "2"), "Altillo Cedro", "Puerto 100% Pino");
        search(Map.of("date", MONDAY, "people", "1"), "Altillo Cedro", "Casa Roble", "Puerto 100% Pino");
        search(Map.of("date", "2030-01-14", "people", "4"), "Altillo Cedro", "Casa Roble", "Puerto 100% Pino");
        search(Map.of("date", "2030-01-06"));
        search(Map.of("date", "2030-06-03"));
    }

    @Test
    void combinesFiltersAndPages() throws Exception {
        search(Map.of("city", "Rosario", "q", "pino", "amenities", "WIFI,PATIO", "maxPrice", "5000", "date", SUNDAY,
                "people", "20"), "Puerto 100% Pino");
        search(Map.of("city", "Rosario", "maxPrice", "4999", "date", SUNDAY));

        api.get("/workspaces?size=2&page=1", null).andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].name", contains("Puerto 100% Pino")))
                .andExpect(jsonPath("$.total").value(3));
    }

    @Test
    void rejectsInvalidFilters() throws Exception {
        for (String query : List.of("people=0", "size=51", "size=0", "page=-1", "date=ayer", "date=-5000-01-01", "amenities=PILETA", "maxPrice=x",
                "maxPrice=-1", "maxPrice=1e200000", "maxPrice=1e-20000")) {
            api.get("/workspaces?" + query, null).andExpect(status().isBadRequest());
        }
        api.get("/workspaces?people=0", null)
                .andExpect(jsonPath("$.errors.people").value("debe ser mayor que o igual a 1"));
        api.get("/workspaces?amenities=PILETA", null)
                .andExpect(jsonPath("$.errors.amenities").value("Ese valor no es válido."));
        mvc.perform(get("/v1/api/workspaces").param("q", "\0")).andExpect(status().isBadRequest());
    }

    @Test
    void anyoneSeesAWorkspace() throws Exception {
        api.get("/workspaces/" + roble, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Casa Roble"))
                .andExpect(jsonPath("$.hourlyPrice").value(3200))
                .andExpect(jsonPath("$.openDays", contains("MONDAY", "TUESDAY")))
                .andExpect(jsonPath("$.openingTime").value("08:00:00"))
                .andExpect(jsonPath("$.amenities", contains("WIFI", "PATIO")))
                .andExpect(jsonPath("$.images", hasSize(0)));
        api.get("/workspaces/999999", null).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("No encontramos ese espacio."));
    }

    @Test
    void adminEditsAndDeletes() throws Exception {
        api.send(PUT, "/workspaces/" + roble, admin,
                workspace("Casa Nogal", "Villa María", 1000.5, 2, List.of("FRIDAY", "TUESDAY"), List.of())).andExpect(status().isOk());
        reload();
        api.get("/workspaces/" + roble, null).andExpect(jsonPath("$.name").value("Casa Nogal"))
                .andExpect(jsonPath("$.openDays", contains("TUESDAY", "FRIDAY")))
                .andExpect(jsonPath("$.amenities", hasSize(0)));

        api.delete("/workspaces/" + roble, admin).andExpect(status().isNoContent());
        reload();
        api.get("/workspaces/" + roble, null).andExpect(status().isNotFound());
    }

    @Test
    void explainsEachInvalidField() throws Exception {
        api.send(POST, "/workspaces", admin, "{\"hourlyPrice\":null,\"capacity\":null}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.length()").value(10));

        invalid("name", "x".repeat(81));
        invalid("name", "con\0nulo");
        invalid("description", "x".repeat(1001));
        invalid("hourlyPrice", 0);
        invalid("hourlyPrice", 10.555);
        invalid("capacity", 0);
        invalid("capacity", 2.5);
        invalid("capacity", 99999999999L);
        invalid("openDays", List.of("FERIADO"));
        invalid("openDays", List.of());
        invalid("openingTime", "08:10");
        invalid("closingTime", "08:30");
        invalid("closingTime", "07:00");
    }

    @Test
    void adminAddsImagesInOrder() throws Exception {
        byte[] cover = Pictures.of("png");
        byte[] second = Pictures.of("jpeg");

        upload(cover).andExpect(status().isOk());
        List<String> urls = JsonPath.read(upload(second).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(), "$.images");
        reload();

        assertThat(urls).hasSize(2);
        mvc.perform(get(urls.get(0))).andExpect(status().isOk()).andExpect(content().contentType("image/png"))
                .andExpect(content().bytes(cover))
                .andExpect(header().string("Cache-Control", "max-age=31536000, public, immutable"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));
        mvc.perform(get(urls.get(1))).andExpect(content().contentType("image/jpeg")).andExpect(content().bytes(second));
        upload("no es una imagen".getBytes()).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("La imagen tiene que ser JPEG o PNG."));
    }

    @Test
    void adminTakesOutImagesAndChoosesTheCover() throws Exception {
        upload(Pictures.of("png"));
        upload(Pictures.of("jpeg"));
        List<String> urls = JsonPath.read(upload(Pictures.of("png")).andReturn().getResponse().getContentAsString(), "$.images");
        reload();

        arrange(List.of(urls.get(2), urls.get(0))).andExpect(status().isOk());
        reload();

        api.get("/workspaces/" + roble, null).andExpect(jsonPath("$.images", contains(urls.get(2), urls.get(0))));
        mvc.perform(get(urls.get(1))).andExpect(status().isNotFound());
        arrange(urls).andExpect(status().isBadRequest());
        arrange(List.of(urls.get(0), urls.get(0))).andExpect(status().isBadRequest());
        api.send(PUT, "/workspaces/" + roble + "/images", admin, "{\"images\":[null]}").andExpect(status().isBadRequest());

        api.delete("/workspaces/" + roble, admin).andExpect(status().isNoContent());
        reload();
        mvc.perform(get(urls.get(0))).andExpect(status().isNotFound());
    }

    @Test
    void aWorkspaceHasUpToEightImages() throws Exception {
        for (int i = 0; i < 8; i++) {
            upload(Pictures.of("png")).andExpect(status().isOk());
        }
        upload(Pictures.of("png")).andExpect(status().isConflict());
    }

    @Test
    void aHiddenWorkspaceIsNotOfferedAndKeepsItsReservations() throws Exception {
        reserve("10:00", "11:00", 2);
        api.delete("/workspaces/" + roble, admin).andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("No se puede borrar un espacio que tiene reservas. Podés ocultarlo."));

        hide(true).andExpect(status().isOk()).andExpect(jsonPath("$.hidden").value(true));
        reload();

        search(Map.of(), "Altillo Cedro", "Puerto 100% Pino");
        api.get("/workspaces/cities", null).andExpect(jsonPath("$", contains("Rosario")));
        api.get("/workspaces/" + roble, null).andExpect(status().isOk()).andExpect(jsonPath("$.hidden").value(true));
        api.get("/workspaces/" + roble + "/availability?date=" + MONDAY, null).andExpect(jsonPath("$[6].freeSeats").value(0));
        api.send(POST, "/reservations", vera, Map.of("workspaceId", roble, "startTime", MONDAY + "T14:00",
                "endTime", MONDAY + "T15:00", "numberOfPeople", 1)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Este espacio ya no recibe reservas."));
        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].status").value("CONFIRMED"));

        hide(false).andExpect(status().isOk());
        reload();
        search(Map.of("city", "Córdoba"), "Casa Roble");
        api.send(PUT, "/admin/workspaces/" + roble + "/visibility", admin, "{}").andExpect(status().isBadRequest());
    }

    @Test
    void adminSeesHowEachWorkspaceIsThatDay() throws Exception {
        reserve("09:30", "10:30", 1);
        reserve("10:00", "11:30", 2);
        hide(true);
        // The hours that passed still count
        clock.set(LocalDateTime.parse("2030-01-07T10:40"));
        reload();

        api.get("/admin/workspaces?date=" + MONDAY, admin).andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Altillo Cedro", "Casa Roble", "Puerto 100% Pino")))
                .andExpect(jsonPath("$[0].deletable").value(true))
                .andExpect(jsonPath("$[1].hidden").value(true))
                .andExpect(jsonPath("$[1].deletable").value(false))
                .andExpect(jsonPath("$[1].upcoming").value(1))
                .andExpect(jsonPath("$[1].slots", hasSize(20)))
                .andExpect(jsonPath("$[1].slots[0:6].takenSeats", contains(0, 0, 0, 1, 3, 2)));
        api.get("/admin/workspaces?date=" + SUNDAY, admin).andExpect(jsonPath("$[1].slots", hasSize(0)));
        api.get("/admin/workspaces?date=-5000-01-01", admin).andExpect(status().isBadRequest());
    }

    private ResultActions hide(boolean hidden) throws Exception {
        return api.send(PUT, "/admin/workspaces/" + roble + "/visibility", admin, Map.of("hidden", hidden));
    }

    private ResultActions arrange(List<String> images) throws Exception {
        return api.send(PUT, "/workspaces/" + roble + "/images", admin, Map.of("images", images));
    }

    private ResultActions upload(byte[] image) throws Exception {
        return mvc.perform(multipart("/v1/api/workspaces/" + roble + "/images").file("images", image)
                .header("Authorization", "Bearer " + admin.token()));
    }

    private void search(Map<String, String> filters, String... expected) throws Exception {
        var request = get("/v1/api/workspaces");
        filters.forEach(request::param);
        String body = mvc.perform(request).andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(expected.length))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        List<String> names = JsonPath.read(body, "$.items[*].name");
        assertThat(names).as(filters.toString()).isEqualTo(Arrays.asList(expected));
    }

    private void invalid(String field, Object value) throws Exception {
        var body = workspace("Casa Roble", "Córdoba", 3200, 4, List.of("MONDAY"), List.of());
        body.put(field, value);
        api.send(POST, "/workspaces", admin, body).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors." + field).isNotEmpty());
    }

    private void reserve(String start, String end, int people) throws Exception {
        api.send(POST, "/reservations", vera, Map.of("workspaceId", roble, "startTime", MONDAY + "T" + start,
                "endTime", MONDAY + "T" + end, "numberOfPeople", people)).andExpect(status().isCreated());
    }

    private int create(Map<String, Object> workspace) throws Exception {
        return JsonPath.read(api.send(POST, "/workspaces", admin, workspace).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.id");
    }

    private static Map<String, Object> workspace(String name, String city, Number price, int capacity,
                                                 List<String> openDays, List<String> amenities) {
        return new HashMap<>(Map.of("name", name, "city", city, "address", "Calle 100", "description", "Con mesas largas",
                "hourlyPrice", price, "capacity", capacity, "openDays", openDays, "openingTime", "08:00",
                "closingTime", "18:00", "amenities", amenities));
    }

    /** The test shares its transaction with the requests: this makes the next one read from the database. */
    private void reload() {
        entities.flush();
        entities.clear();
    }
}
