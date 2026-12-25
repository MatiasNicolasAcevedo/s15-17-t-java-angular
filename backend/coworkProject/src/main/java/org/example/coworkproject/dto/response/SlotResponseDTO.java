package org.example.coworkproject.dto.response;

import java.time.LocalTime;

/** Half an hour of a workspace. `freeSeats` is 0 when it can no longer be booked. */
public record SlotResponseDTO(LocalTime start, LocalTime end, int freeSeats) {
}
