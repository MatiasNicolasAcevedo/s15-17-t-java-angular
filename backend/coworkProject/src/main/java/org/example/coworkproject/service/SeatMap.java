package org.example.coworkproject.service;

import org.example.coworkproject.entity.ReservationEntity;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Counts seats half hour by half hour: two reservations that do not meet share the same seat. */
public final class SeatMap {

    public static final Duration SLOT = Duration.ofMinutes(30);

    public record Slot(LocalDateTime start, LocalDateTime end, int freeSeats) {
    }

    private SeatMap() {
    }

    public static List<Slot> of(int capacity, List<ReservationEntity> reservations, LocalDateTime from, LocalDateTime to) {
        List<Slot> slots = new ArrayList<>();
        for (LocalDateTime start = from; !start.plus(SLOT).isAfter(to); start = start.plus(SLOT)) {
            LocalDateTime slotStart = start;
            LocalDateTime slotEnd = start.plus(SLOT);
            int taken = reservations.stream()
                    .filter(r -> r.getStartTime().isBefore(slotEnd) && r.getEndTime().isAfter(slotStart))
                    .mapToInt(ReservationEntity::getNumberOfPeople)
                    .sum();
            slots.add(new Slot(slotStart, slotEnd, Math.max(0, capacity - taken)));
        }
        return slots;
    }
}
