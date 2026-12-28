package org.example.coworkproject.service;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.exception.InvalidFieldException;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** When a workspace can be booked, and how many seats are left. */
@Component
@RequiredArgsConstructor
public class Availability {

    public static final Duration MIN_DURATION = Duration.ofHours(1);
    public static final int MAX_DAYS_AHEAD = 90;

    private final Clock clock;

    /** Every half hour of that day; empty if it does not open. The ones that can no longer be booked have no free seats. */
    public List<SeatMap.Slot> slots(WorkspaceEntity workspace, LocalDate date, List<ReservationEntity> takingSeats) {
        LocalDateTime now = LocalDateTime.now(clock);
        return openHours(workspace, date, takingSeats).stream()
                .map(slot -> !workspace.isHidden() && isBookable(slot.start(), now) ? slot : new SeatMap.Slot(slot.start(), slot.end(), 0))
                .toList();
    }

    /** The same, but with the free seats of every hour, as if it could still be booked. */
    public static List<SeatMap.Slot> openHours(WorkspaceEntity workspace, LocalDate date, List<ReservationEntity> takingSeats) {
        if (!workspace.getOpenDays().contains(date.getDayOfWeek())) {
            return List.of();
        }
        return SeatMap.of(workspace.getCapacity(), takingSeats,
                date.atTime(workspace.getOpeningTime()), date.atTime(workspace.getClosingTime()));
    }

    /** Whether those people can stay at least the shortest time allowed. */
    public boolean hasRoom(WorkspaceEntity workspace, LocalDate date, List<ReservationEntity> takingSeats, int people) {
        long needed = MIN_DURATION.dividedBy(SeatMap.SLOT);
        int inARow = 0;
        for (SeatMap.Slot slot : slots(workspace, date, takingSeats)) {
            inARow = slot.freeSeats() >= people ? inARow + 1 : 0;
            if (inARow == needed) {
                return true;
            }
        }
        return false;
    }

    /** A year that nobody means, such as -5000, does not reach the database: PostgreSQL cannot store it. */
    public static void checkDate(LocalDate date) {
        if (date.getYear() < 2000 || date.getYear() > 9999) {
            throw new InvalidFieldException("date", "Esa fecha no es válida.");
        }
    }

    public static boolean isBookable(LocalDateTime start, LocalDateTime now) {
        return !start.isBefore(now) && !start.toLocalDate().isAfter(now.toLocalDate().plusDays(MAX_DAYS_AHEAD));
    }
}
