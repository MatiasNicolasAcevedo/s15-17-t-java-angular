package org.example.coworkproject.dto.request;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.OptBoolean;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

/** Times are local to the workspace. Not lenient, so that one with «Z» is rejected instead of read as local. */
public record ReservationRequestDTO(
        @NotNull(message = "Elegí un espacio.") Long workspaceId,
        @NotNull(message = "Elegí la hora de inicio.")
        @JsonFormat(lenient = OptBoolean.FALSE) LocalDateTime startTime,
        @NotNull(message = "Elegí la hora de fin.")
        @JsonFormat(lenient = OptBoolean.FALSE) LocalDateTime endTime,
        @NotNull(message = "Elegí para cuántas personas es.")
        @Min(value = 1, message = "Tiene que ser al menos una persona.") Integer numberOfPeople) {
}
