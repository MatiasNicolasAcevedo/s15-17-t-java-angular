package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ReviewRequestDTO(
        @NotNull(message = "Elegí un puntaje.")
        @Min(value = 1, message = "El puntaje va de 1 a 5.")
        @Max(value = 5, message = "El puntaje va de 1 a 5.") Short rating,
        // Several lines are fine, but PostgreSQL cannot store a null character
        @Size(max = 500, message = "El comentario no puede tener más de 500 caracteres.")
        @Pattern(regexp = "[^\\x00]*", message = "El comentario tiene caracteres que no se pueden guardar.") String comment) {
}
