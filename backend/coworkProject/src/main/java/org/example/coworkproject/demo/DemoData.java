package org.example.coworkproject.demo;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.coworkproject.entity.Amenity;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.entity.Review;
import org.example.coworkproject.entity.Role;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.ReservationCode;
import org.example.coworkproject.service.SeatMap;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

/**
 * Fictional workspaces, people and reservations for docs/specs/demo-journey.md. Only with the "demo" profile:
 * the passwords are public. The dates are relative to the day it loads. Loading again only restores the two accounts.
 */
@Slf4j
@Component
@Profile("demo")
@RequiredArgsConstructor
public class DemoData implements ApplicationRunner {

    public static final String VERA = "vera@woodwork.local";
    public static final String ADMIN = "admin@woodwork.local";
    public static final String PASSWORD = "Demo1234!";

    private static final String BRUNO = "bruno@woodwork.local";
    private static final int DAYS_WITH_PEOPLE = 14;

    private final UserRepository users;
    private final WorkspaceRepository workspaces;
    private final ReservationRepository reservations;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper json;
    private final Clock clock;

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        saveUser(ADMIN, "Admin WoodWork", PASSWORD, Role.ADMIN);
        UserEntity vera = saveUser(VERA, "Vera Paz", PASSWORD, Role.USER);
        // Nobody knows the password of this account, so it exists only if the demo was loaded.
        // The other two could have been registered by hand
        if (users.existsByEmailIgnoreCase(BRUNO)) {
            log.info("Demo data was already loaded");
            return;
        }
        List<UserEntity> others = List.of(
                saveOther(BRUNO, "Bruno Sosa"),
                saveOther("lucia@woodwork.local", "Lucía Ferrer"),
                saveOther("tomas@woodwork.local", "Tomás Rey"),
                saveOther("ines@woodwork.local", "Inés Quiroga"));
        List<WorkspaceEntity> catalog = loadWorkspaces();

        // Always the same sequence, so every load gives the same demo
        Random random = new Random(20240517);
        List<ReservationEntity> all = new ArrayList<>(veraReservations(vera, catalog, random));
        LocalDate today = LocalDate.now(clock);
        for (WorkspaceEntity workspace : catalog) {
            for (int day = 0; day < DAYS_WITH_PEOPLE; day++) {
                addPeople(all, workspace, today.plusDays(day), others, random);
            }
        }
        all.addAll(reviewed(catalog, others, random));
        reservations.saveAll(all);
        log.warn("Demo data loaded: {} and {} have a public password. Never use this profile with real data", VERA, ADMIN);
    }

    /** Two that already happened, one ahead and one cancelled. */
    private List<ReservationEntity> veraReservations(UserEntity vera, List<WorkspaceEntity> catalog, Random random) {
        ReservationEntity cancelled = reservation(vera, catalog.get(3), 9, "14:00", "16:00", 4, random);
        cancelled.setStatus(ReservationStatus.CANCELLED);
        return List.of(
                reservation(vera, catalog.get(1), -26, "10:00", "13:00", 1, random),
                reservation(vera, catalog.get(0), -12, "09:00", "12:30", 2, random),
                reservation(vera, catalog.get(2), 6, "09:30", "12:00", 1, random),
                cancelled);
    }

    /** Visits of the last weeks, by the other accounts of the demo, with what they thought. */
    private List<ReservationEntity> reviewed(List<WorkspaceEntity> catalog, List<UserEntity> others, Random random) throws IOException {
        List<ReservationEntity> visits = new ArrayList<>();
        int daysAgo = 40;
        for (DemoReview review : read("demo/reviews.json", DemoReview[].class)) {
            WorkspaceEntity workspace = catalog.stream().filter(w -> w.getName().equals(review.workspace())).findFirst().orElseThrow();
            UserEntity author = others.stream().filter(user -> user.getEmail().equals(review.author())).findFirst().orElseThrow();
            // Never closer than ten days, so that moving to the next open day cannot reach today
            ReservationEntity visit = reservation(author, workspace, -daysAgo, "10:00", "12:00", 1, random);
            visit.setReview(new Review(review.rating(), review.comment(), visit.getEndTime().plusHours(20).atZone(clock.getZone()).toInstant()));
            visits.add(visit);
            daysAgo -= 2;
        }
        return visits;
    }

    /** On the first day it opens from `days` after today. */
    private ReservationEntity reservation(UserEntity user, WorkspaceEntity workspace, int days,
                                          String start, String end, int people, Random random) {
        LocalDate date = LocalDate.now(clock).plusDays(days);
        while (!workspace.getOpenDays().contains(date.getDayOfWeek())) {
            date = date.plusDays(1);
        }
        return new ReservationEntity(ReservationCode.next(random), workspace, user, date.atTime(LocalTime.parse(start)),
                date.atTime(LocalTime.parse(end)), people, clock.instant().minus(Duration.ofDays(Math.max(3, 3 - days))));
    }

    private void addPeople(List<ReservationEntity> all, WorkspaceEntity workspace, LocalDate date,
                           List<UserEntity> others, Random random) {
        if (!workspace.getOpenDays().contains(date.getDayOfWeek())) {
            return;
        }
        LocalDateTime opening = date.atTime(workspace.getOpeningTime());
        LocalDateTime closing = date.atTime(workspace.getClosingTime());
        int slots = (int) Duration.between(opening, closing).dividedBy(SeatMap.SLOT);
        for (UserEntity user : others) {
            int first = random.nextInt(slots - 3);
            LocalDateTime start = opening.plus(SeatMap.SLOT.multipliedBy(first));
            LocalDateTime end = start.plus(SeatMap.SLOT.multipliedBy(Math.min(slots - first, 3 + random.nextInt(8))));
            int people = 1 + random.nextInt(Math.max(1, workspace.getCapacity() / 2));

            List<ReservationEntity> sameTime = all.stream()
                    .filter(r -> r.getWorkspace() == workspace && r.getStatus() == ReservationStatus.CONFIRMED)
                    .toList();
            if (SeatMap.of(workspace.getCapacity(), sameTime, start, end).stream().allMatch(s -> s.freeSeats() >= people)) {
                all.add(new ReservationEntity(ReservationCode.next(random), workspace, user, start, end, people,
                        clock.instant().minus(Duration.ofDays(2))));
            }
        }
    }

    private List<WorkspaceEntity> loadWorkspaces() throws IOException {
        return workspaces.saveAll(read("demo/workspaces.json", DemoWorkspace[].class).stream()
                .map(DemoWorkspace::toEntity).toList());
    }

    private <T> List<T> read(String path, Class<T[]> type) throws IOException {
        try (InputStream file = new ClassPathResource(path).getInputStream()) {
            return List.of(json.readValue(file, type));
        }
    }

    private UserEntity saveOther(String email, String fullName) {
        return saveUser(email, fullName, UUID.randomUUID().toString(), Role.USER);
    }

    private UserEntity saveUser(String email, String fullName, String password, Role role) {
        UserEntity user = users.findUserByEmailIgnoreCase(email)
                .orElseGet(() -> UserEntity.builder().email(email).fullName(fullName).build());
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        return users.save(user);
    }

    private record DemoReview(String workspace, String author, short rating, String comment) {
    }

    private record DemoWorkspace(String name, String city, String address, String description, BigDecimal hourlyPrice,
                                 int capacity, Set<DayOfWeek> openDays, LocalTime openingTime, LocalTime closingTime,
                                 Set<Amenity> amenities, List<String> images) {

        WorkspaceEntity toEntity() {
            WorkspaceEntity workspace = new WorkspaceEntity();
            workspace.setName(name);
            workspace.setCity(city);
            workspace.setAddress(address);
            workspace.setDescription(description);
            workspace.setHourlyPrice(hourlyPrice);
            workspace.setCapacity(capacity);
            workspace.setOpenDays(openDays);
            workspace.setOpeningTime(openingTime);
            workspace.setClosingTime(closingTime);
            workspace.setAmenities(amenities);
            workspace.setImages(new ArrayList<>(images));
            return workspace;
        }
    }
}
