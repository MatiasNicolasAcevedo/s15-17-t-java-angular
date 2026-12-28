package org.example.coworkproject;

import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.support.ApiClient;
import org.example.coworkproject.support.ApiClient.Account;
import org.example.coworkproject.support.IntegrationTest;
import org.example.coworkproject.support.TestClock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The rules of docs/specs/reservations.md, by their number. It is Monday 2030-01-07, 09:10. */
@IntegrationTest
class ReservationTest {

    private static final String MONDAY = "2030-01-07";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private UserRepository users;
    @Autowired
    private WorkspaceRepository workspaces;
    @Autowired
    private ReservationRepository reservations;
    @Autowired
    private EntityManager entities;
    @Autowired
    private TestClock clock;

    private ApiClient api;
    private Account vera;
    private Account bruno;
    private WorkspaceEntity workspace;

    @BeforeEach
    void setUp() throws Exception {
        clock.reset();
        api = new ApiClient(mvc, json);
        vera = api.register("vera@example.com");
        bruno = api.register("bruno@example.com");
        workspace = saveWorkspace(4);
    }

    @Test
    void bookingReturnsThePassAndTheTotal() throws Exception {
        // 5: 1.5 hours x 3 people x 1500.50
        book(vera, "10:00", "11:30", 3).andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value(org.hamcrest.Matchers.matchesPattern("[A-HJKMNP-Z2-9]{6}")))
                .andExpect(jsonPath("$.total").value(6752.25))
                .andExpect(jsonPath("$.hourlyPrice").value(1500.50))
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.cancellable").value(true))
                .andExpect(jsonPath("$.startTime").value(MONDAY + "T10:00:00"))
                .andExpect(jsonPath("$.workspace.name").value("Casa Roble"))
                .andExpect(jsonPath("$.user").doesNotExist());
    }

    @Test
    void rejectsInvalidPeople() throws Exception {
        // 1
        for (Object people : new Object[]{0, -1, 1.5, null}) {
            Map<String, Object> body = body("10:00", "11:00", 1);
            body.put("numberOfPeople", people);
            api.send(POST, "/reservations", vera, body).andExpect(status().isBadRequest());
        }
        api.send(POST, "/reservations", vera, Map.of()).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.workspaceId").isNotEmpty())
                .andExpect(jsonPath("$.errors.startTime").isNotEmpty())
                .andExpect(jsonPath("$.errors.endTime").isNotEmpty())
                .andExpect(jsonPath("$.errors.numberOfPeople").isNotEmpty());
        book(vera, "10:00", "11:00", 1).andExpect(status().isCreated());
        book(vera, "10:00", "11:00", Integer.MAX_VALUE).andExpect(status().isConflict());
    }

    @Test
    void rejectsInvalidTimes() throws Exception {
        // 2
        rejects(MONDAY + "T10:15", MONDAY + "T11:15", "Los horarios van de media en media hora.");
        rejects(MONDAY + "T10:00:01", MONDAY + "T11:00", "Los horarios van de media en media hora.");
        rejects(MONDAY + "T10:00", "2030-01-08T10:00", "La reserva tiene que empezar y terminar el mismo día.");
        rejects(MONDAY + "T10:00", MONDAY + "T10:30", "La reserva tiene que durar al menos una hora.");
        rejects(MONDAY + "T12:00", MONDAY + "T10:00", "La reserva tiene que durar al menos una hora.");
        // 3
        rejects(MONDAY + "T09:00", MONDAY + "T11:00", "Ese horario ya pasó.");
        rejects(MONDAY + "T17:30", MONDAY + "T18:30", "El espacio está cerrado en ese horario.");
        rejects("2030-01-14T07:30", "2030-01-14T09:00", "El espacio está cerrado en ese horario.");
        rejects("2030-01-13T10:00", "2030-01-13T11:00", "El espacio está cerrado en ese horario.");
        rejects("2030-04-08T10:00", "2030-04-08T11:00", "Se puede reservar hasta 90 días antes.");
    }

    /** «15:00Z» is noon in Córdoba: reading it as 15:00 would book another time without a warning. */
    @Test
    void rejectsTimesWithAZone() throws Exception {
        book(vera, MONDAY + "T15:00:00Z", MONDAY + "T16:00:00Z", 1).andExpect(status().isBadRequest());
        book(vera, MONDAY + "T15:00:00", MONDAY + "T16:00:00Z", 1).andExpect(status().isBadRequest());
        book(vera, MONDAY + "T15:00:00-03:00", MONDAY + "T16:00:00-03:00", 1).andExpect(status().isBadRequest());
    }

    @Test
    void rejectsADateThatNobodyMeans() throws Exception {
        Account admin = api.registerAdmin("admin@example.com", users);
        for (String path : new String[]{"/workspaces/" + workspace.getId() + "/availability", "/admin/reservations"}) {
            api.get(path + "?date=-5000-01-01", admin).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.date").isNotEmpty());
        }
    }

    @Test
    void acceptsTheLimits() throws Exception {
        book(vera, "2030-01-14T08:00", "2030-01-14T18:00", 4).andExpect(status().isCreated());
        // 90 days after 2030-01-07 is Sunday 2030-04-07
        workspace.setOpenDays(EnumSet.of(DayOfWeek.SUNDAY));
        entities.flush();
        book(vera, "2030-04-07T10:00", "2030-04-07T11:00", 1).andExpect(status().isCreated());
    }

    @Test
    void countsSeatsHalfHourByHalfHour() throws Exception {
        // 4: these two never meet, so they use the same 3 seats
        book(vera, "10:00", "12:00", 3).andExpect(status().isCreated());
        book(vera, "12:00", "14:00", 3).andExpect(status().isCreated());

        book(bruno, "10:00", "14:00", 1).andExpect(status().isCreated());
        book(bruno, "13:00", "15:00", 1).andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("No quedan lugares para esa cantidad de personas en ese horario."));
        book(bruno, "14:00", "15:00", 4).andExpect(status().isCreated());
    }

    @Test
    void availabilityIsPublicAndMatchesWhatCanBeBooked() throws Exception {
        book(vera, "10:00", "11:00", 3);
        String path = "/workspaces/" + workspace.getId() + "/availability?date=";

        String body = api.get(path + MONDAY, null).andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(20)))
                .andExpect(jsonPath("$[0].start").value("08:00:00"))
                .andExpect(jsonPath("$[19].end").value("18:00:00"))
                .andReturn().getResponse().getContentAsString();
        List<Integer> free = JsonPath.read(body, "$[*].freeSeats");
        // 08:00, 08:30 and 09:00 are gone; 10:00 and 10:30 have one seat left
        assertThat(free.subList(0, 7)).containsExactly(0, 0, 0, 4, 1, 1, 4);

        api.get(path + "2030-01-13", null).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        api.get(path + "2030-06-03", null).andExpect(jsonPath("$[0].freeSeats").value(0));
        api.get(path + "ayer", null).andExpect(status().isBadRequest());
        api.get("/workspaces/999999/availability?date=" + MONDAY, null).andExpect(status().isNotFound());
    }

    @Test
    void cancellingFreesTheSeats() throws Exception {
        // 7
        int id = id(book(vera, "10:00", "12:00", 4));
        book(bruno, "10:00", "12:00", 1).andExpect(status().isConflict());

        api.delete("/reservations/" + id, vera).andExpect(status().isNoContent());
        entities.flush();

        book(bruno, "10:00", "12:00", 4).andExpect(status().isCreated());
        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].status").value("CANCELLED"))
                .andExpect(jsonPath("$[0].cancellable").value(false));
        clock.set(LocalDateTime.parse(MONDAY + "T15:00"));
        api.delete("/reservations/" + id, vera).andExpect(status().isNoContent());
    }

    @Test
    void onlyItsOwnerCancelsAndBeforeItStarts() throws Exception {
        // 7
        Account admin = api.registerAdmin("admin@example.com", users);
        int id = id(book(vera, "10:00", "12:00", 1));

        api.delete("/reservations/" + id, null).andExpect(status().isUnauthorized());
        api.delete("/reservations/" + id, bruno).andExpect(status().isForbidden());
        api.delete("/reservations/" + id, admin).andExpect(status().isForbidden());
        api.delete("/reservations/999999", vera).andExpect(status().isNotFound());

        clock.set(LocalDateTime.parse(MONDAY + "T10:00"));
        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].cancellable").value(false));
        api.delete("/reservations/" + id, vera).andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("La reserva ya empezó y no se puede cancelar."));
    }

    @Test
    void onlyWhoWentSaysWhatTheyThoughtAndOnce() throws Exception {
        int id = id(book(vera, "10:00", "12:00", 1));
        var five = Map.of("rating", 5, "comment", "  Muy tranquilo.  ");
        String review = "/reservations/" + id + "/review";

        // Before it ends, not even its owner
        clock.set(LocalDateTime.parse(MONDAY + "T11:59"));
        api.send(POST, review, vera, five).andExpect(status().isConflict());
        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].reviewable").value(false));

        clock.set(LocalDateTime.parse(MONDAY + "T12:00"));
        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].reviewable").value(true));
        api.send(POST, review, null, five).andExpect(status().isUnauthorized());
        api.send(POST, review, bruno, five).andExpect(status().isForbidden());
        api.send(POST, "/reservations/999999/review", vera, five).andExpect(status().isNotFound());
        for (Object wrong : List.of(Map.of("rating", 0), Map.of("rating", 6), Map.of("rating", 4.5), Map.of("comment", "sin puntaje"),
                Map.of("rating", 5, "comment", "x".repeat(501)), Map.of("rating", 5, "comment", "con\0nulo"))) {
            api.send(POST, review, vera, wrong).andExpect(status().isBadRequest());
        }
        api.send(POST, review, vera, five).andExpect(status().isCreated())
                .andExpect(jsonPath("$.reviewable").value(false))
                .andExpect(jsonPath("$.review.rating").value(5))
                .andExpect(jsonPath("$.review.comment").value("Muy tranquilo."));
        api.send(POST, review, vera, Map.of("rating", 1)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Ya opinaste sobre esta reserva."));
    }

    @Test
    void aCancelledReservationHasNoReview() throws Exception {
        int id = id(book(vera, "10:00", "12:00", 1));
        api.delete("/reservations/" + id, vera).andExpect(status().isNoContent());
        clock.set(LocalDateTime.parse(MONDAY + "T13:00"));

        api.send(POST, "/reservations/" + id + "/review", vera, Map.of("rating", 5)).andExpect(status().isConflict());
    }

    @Test
    void reviewsArePublicWithTheirAverage() throws Exception {
        String path = "/workspaces/" + workspace.getId();
        api.get(path, null).andExpect(jsonPath("$.rating").isEmpty()).andExpect(jsonPath("$.reviews").value(0));
        int first = id(book(vera, "10:00", "11:00", 1));
        int second = id(book(bruno, "10:00", "11:00", 1));
        int third = id(book(bruno, "11:00", "12:00", 1));
        clock.set(LocalDateTime.parse(MONDAY + "T13:00"));
        api.send(POST, "/reservations/" + first + "/review", vera, Map.of("rating", 5, "comment", "Muy tranquilo."));
        clock.set(LocalDateTime.parse(MONDAY + "T14:00"));
        api.send(POST, "/reservations/" + second + "/review", bruno, Map.of("rating", 4, "comment", " "));
        api.send(POST, "/reservations/" + third + "/review", bruno, Map.of("rating", 4));
        entities.flush();
        entities.clear();

        api.get(path, null).andExpect(jsonPath("$.rating").value(4.3)).andExpect(jsonPath("$.reviews").value(3));
        api.get("/workspaces", null).andExpect(jsonPath("$.items[0].rating").value(4.3));
        api.get(path + "/reviews", null).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].comment").isEmpty())
                .andExpect(jsonPath("$[2].author").value("Vera P."))
                .andExpect(jsonPath("$[2].comment").value("Muy tranquilo."))
                .andExpect(jsonPath("$[2].email").doesNotExist());
        api.get("/workspaces/999999/reviews", null).andExpect(status().isNotFound());
    }

    @Test
    void aNewPriceDoesNotChangeOldReservations() throws Exception {
        // 8
        book(vera, "10:00", "11:00", 1);
        workspace.setHourlyPrice(new BigDecimal("9999"));
        entities.flush();
        entities.clear();

        api.get("/reservations/mine", vera).andExpect(jsonPath("$[0].total").value(1500.50));
    }

    @Test
    void eachOneSeesTheirsAndAdminSeesTheDay() throws Exception {
        Account admin = api.registerAdmin("admin@example.com", users);
        book(vera, "15:00", "16:00", 1);
        book(bruno, "10:00", "11:00", 1);
        book(vera, "2030-01-14T10:00", "2030-01-14T11:00", 1);

        api.get("/reservations/mine", vera).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].startTime").value("2030-01-14T10:00:00"));
        api.get("/reservations/mine", null).andExpect(status().isUnauthorized());

        String day = "/admin/reservations?date=" + MONDAY;
        api.get(day, admin).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].user.email").value(bruno.email()))
                .andExpect(jsonPath("$[0].code").isNotEmpty())
                .andExpect(jsonPath("$[0].user.password").doesNotExist());
        api.get(day, vera).andExpect(status().isForbidden());
        api.get(day, null).andExpect(status().isUnauthorized());
    }

    @Test
    void bookingNeedsASessionAndAnExistingWorkspace() throws Exception {
        api.send(POST, "/reservations", null, body("10:00", "11:00", 1)).andExpect(status().isUnauthorized());
        Map<String, Object> body = body("10:00", "11:00", 1);
        body.put("workspaceId", 999_999);
        api.send(POST, "/reservations", vera, body).andExpect(status().isNotFound());
    }

    @Test
    void aWorkspaceWithReservationsCannotBeDeleted() throws Exception {
        Account admin = api.registerAdmin("admin@example.com", users);
        book(vera, "10:00", "11:00", 1);

        api.delete("/workspaces/" + workspace.getId(), admin).andExpect(status().isConflict());
    }

    /** 6: outside the transaction of the test, because each request needs its own. */
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void twoPeopleCannotTakeTheLastSeat() throws Exception {
        WorkspaceEntity single = saveWorkspace(1);
        workspace = single;
        int people = 8;
        var ready = new CountDownLatch(people);
        try (var threads = Executors.newFixedThreadPool(people)) {
            Callable<Integer> attempt = () -> {
                ready.countDown();
                ready.await();
                return book(vera, "10:00", "11:00", 1).andReturn().getResponse().getStatus();
            };
            List<Future<Integer>> attempts = new ArrayList<>();
            for (int i = 0; i < people; i++) {
                attempts.add(threads.submit(attempt));
            }
            List<Integer> answers = new ArrayList<>();
            for (Future<Integer> a : attempts) {
                answers.add(a.get());
            }
            assertThat(answers).containsOnly(201, 409).containsOnlyOnce(201);
        } finally {
            reservations.deleteAll();
            workspaces.deleteAll();
            users.deleteAll();
        }
    }

    /** Whoever hides a workspace does not lose it to someone who was saving its data. */
    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void savingAndHidingAtOnceKeepsBoth() throws Exception {
        try (var threads = Executors.newFixedThreadPool(2)) {
            Account admin = api.registerAdmin("admin@example.com", users);
            String path = "/workspaces/" + workspace.getId();
            var data = Map.of("name", "Casa Nogal", "city", "Córdoba", "address", "Calle 1", "description", "Mesas", "hourlyPrice", 100,
                    "capacity", 4, "openDays", Set.of("MONDAY"), "openingTime", "08:00", "closingTime", "18:00", "amenities", Set.of());
            for (int round = 0; round < 10; round++) {
                api.send(PUT, "/admin" + path + "/visibility", admin, Map.of("hidden", false));
                var together = new CyclicBarrier(2);
                var answers = threads.invokeAll(List.<Callable<Integer>>of(
                        () -> {
                            together.await();
                            return api.send(PUT, path, admin, data).andReturn().getResponse().getStatus();
                        },
                        () -> {
                            together.await();
                            return api.send(PUT, "/admin" + path + "/visibility", admin, Map.of("hidden", true)).andReturn().getResponse().getStatus();
                        }));
                for (Future<Integer> answer : answers) {
                    assertThat(answer.get()).isEqualTo(200);
                }
                api.get(path, null).andExpect(jsonPath("$.hidden").value(true));
            }
        } finally {
            reservations.deleteAll();
            workspaces.deleteAll();
            users.deleteAll();
        }
    }

    private WorkspaceEntity saveWorkspace(int capacity) {
        var saved = new WorkspaceEntity();
        saved.setName("Casa Roble");
        saved.setCity("Córdoba");
        saved.setDescription("Patio");
        saved.setAddress("Gorriti 100");
        saved.setCapacity(capacity);
        saved.setHourlyPrice(new BigDecimal("1500.50"));
        saved.setOpenDays(Set.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY));
        saved.setOpeningTime(LocalTime.of(8, 0));
        saved.setClosingTime(LocalTime.of(18, 0));
        return workspaces.saveAndFlush(saved);
    }

    private ResultActions book(Account who, String start, String end, int people) throws Exception {
        return api.send(POST, "/reservations", who, body(start, end, people));
    }

    /** Hours without a date are of that Monday. */
    private Map<String, Object> body(String start, String end, int people) {
        Map<String, Object> body = new HashMap<>();
        body.put("workspaceId", workspace.getId());
        body.put("startTime", start.contains("T") ? start : MONDAY + "T" + start);
        body.put("endTime", end.contains("T") ? end : MONDAY + "T" + end);
        body.put("numberOfPeople", people);
        return body;
    }

    private void rejects(String start, String end, String detail) throws Exception {
        book(vera, start, end, 1).andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value(detail));
    }

    private static int id(ResultActions result) throws Exception {
        return JsonPath.read(result.andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(), "$.id");
    }
}
