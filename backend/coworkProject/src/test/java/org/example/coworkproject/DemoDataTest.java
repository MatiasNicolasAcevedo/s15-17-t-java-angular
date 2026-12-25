package org.example.coworkproject;

import org.example.coworkproject.demo.DemoData;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.SeatMap;
import org.example.coworkproject.support.IntegrationTest;
import org.example.coworkproject.support.TestClock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;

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
