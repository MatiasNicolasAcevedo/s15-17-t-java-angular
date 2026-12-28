package org.example.coworkproject.dto.response;

import java.time.LocalTime;

/** Unlike SlotResponseDTO, it also counts the hours that already passed. */
public record TakenSlotResponseDTO(LocalTime start, LocalTime end, int takenSeats) {
}
