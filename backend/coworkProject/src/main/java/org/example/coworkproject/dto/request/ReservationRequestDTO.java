package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record ReservationRequestDTO(
        @NotNull(message = "Elegí la hora de inicio.") LocalDateTime startTime,
        @NotNull(message = "Elegí la hora de fin.") LocalDateTime endTime,
        @Min(value = 1, message = "Tiene que ser al menos una persona.") int numberOfPeople) {
}
