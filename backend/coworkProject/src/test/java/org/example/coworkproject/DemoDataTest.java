package org.example.coworkproject;

import org.example.coworkproject.demo.DemoData;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.entity.Role;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.SeatMap;
import org.example.coworkproject.support.IntegrationTest;
import org.example.coworkproject.support.TestClock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@IntegrationTest
class DemoDataTest {

    @Autowired
    private ApplicationContext context;
    @Autowired
    private UserRepository users;
    @Autowired
    private WorkspaceRepository workspaces;
    @Autowired
    private ReservationRepository reservations;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private TestClock clock;

    @BeforeEach
    void setUp() {
        clock.reset();
    }

    @Test
    void isNotThereWithoutItsProfile() {
        assertThat(context.getBeanNamesForType(DemoData.class)).isEmpty();
        assertThat(users.count()).isZero();
    }

    @Test
    void loadingTwiceLeavesTheSameData() throws Exception {
        load();
        List<Long> loaded = counts();

        load();

        assertThat(loaded.get(1)).isEqualTo(10);
        assertThat(counts()).isEqualTo(loaded);
    }

    /** What a local database may already have: accounts registered by hand, or the old create-admin.sh. */
    @ParameterizedTest
    @ValueSource(strings = {DemoData.ADMIN, DemoData.VERA})
    void loadsEverythingWhenOneOfItsAccountsExists(String email) throws Exception {
        users.saveAndFlush(UserEntity.builder().email(email).fullName("Otra").password("otra").role(Role.USER).build());

        load();

        assertThat(workspaces.count()).isEqualTo(10);
        assertThat(reservations.findByUser(users.findUserByEmailIgnoreCase(DemoData.VERA).orElseThrow().getId())).hasSize(4);
        UserEntity admin = users.findUserByEmailIgnoreCase(DemoData.ADMIN).orElseThrow();
        assertThat(admin.getRole()).isEqualTo(Role.ADMIN);
        assertThat(passwordEncoder.matches(DemoData.PASSWORD, admin.getPassword())).isTrue();
    }

    @Test
    void theReservationsMakeSense() throws Exception {
        load();
        LocalDateTime now = LocalDateTime.now(clock);

        var vera = reservations.findByUser(users.findUserByEmailIgnoreCase(DemoData.VERA).orElseThrow().getId());
        assertThat(vera).hasSize(4);
        assertThat(vera).filteredOn(r -> r.getEndTime().isBefore(now)).hasSize(2);
        assertThat(vera).filteredOn(r -> r.getStatus() == ReservationStatus.CANCELLED).hasSize(1);

        assertThat(reservations.findAll()).hasSizeGreaterThan(100).allSatisfy(r -> {
            assertThat(r.getWorkspace().getOpenDays()).contains(r.getStartTime().getDayOfWeek());
            assertThat(r.getStartTime().toLocalTime()).isAfterOrEqualTo(r.getWorkspace().getOpeningTime());
            assertThat(r.getEndTime().toLocalTime()).isBeforeOrEqualTo(r.getWorkspace().getClosingTime());
            assertThat(peopleDuring(r)).isLessThanOrEqualTo(r.getWorkspace().getCapacity());
        });
    }

    @Test
    void everyReviewComesFromSomeoneWhoWent() throws Exception {
        load();
        LocalDateTime now = LocalDateTime.now(clock);

        var reviewed = reservations.findAll().stream().filter(r -> r.getReview() != null).toList();
        assertThat(reviewed).allSatisfy(r -> {
            assertThat(r.getEndTime()).isBefore(now);
            assertThat(r.getReview().createdAt()).isBetween(r.getEndTime().atZone(clock.getZone()).toInstant(), clock.instant());
        });
        assertThat(reviewed).extracting(r -> r.getWorkspace().getId()).containsAll(
                workspaces.findAll().stream().map(WorkspaceEntity::getId).toList());
        // Vera writes hers during the demo
        assertThat(reviewed).noneMatch(r -> r.getUser().getEmail().equals(DemoData.VERA));
    }

    /** The most people in the workspace at any half hour of that reservation. */
    private int peopleDuring(ReservationEntity reservation) {
        var together = reservations.findTakingSeats(
                List.of(reservation.getWorkspace()), reservation.getStartTime(), reservation.getEndTime());
        return SeatMap.of(Integer.MAX_VALUE, together, reservation.getStartTime(), reservation.getEndTime()).stream()
                .mapToInt(slot -> Integer.MAX_VALUE - slot.freeSeats()).max().orElseThrow();
    }

    private void load() throws Exception {
        context.getAutowireCapableBeanFactory().createBean(DemoData.class).run(null);
    }

    private List<Long> counts() {
        return List.of(users.count(), workspaces.count(), reservations.count());
    }
}
