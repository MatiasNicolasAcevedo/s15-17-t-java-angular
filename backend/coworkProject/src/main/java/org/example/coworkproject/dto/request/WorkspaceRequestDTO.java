package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.example.coworkproject.entity.Amenity;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Set;

public record WorkspaceRequestDTO(
        @NotBlank(message = "Ingresá el nombre.")
        @Size(max = 80, message = "El nombre no puede tener más de 80 caracteres.")
        @Pattern(regexp = ONE_LINE, message = INVALID_CHARACTERS)
        String name,

        @NotBlank(message = "Ingresá la ciudad.")
        @Size(max = 60, message = "La ciudad no puede tener más de 60 caracteres.")
        @Pattern(regexp = ONE_LINE, message = INVALID_CHARACTERS)
        String city,

        @NotBlank(message = "Ingresá la dirección.")
        @Size(max = 120, message = "La dirección no puede tener más de 120 caracteres.")
        @Pattern(regexp = ONE_LINE, message = INVALID_CHARACTERS)
        String address,

        @NotBlank(message = "Contá cómo es el espacio.")
        @Size(max = 1000, message = "La descripción no puede tener más de 1000 caracteres.")
        @Pattern(regexp = "[^\\x00]*", message = INVALID_CHARACTERS)
        String description,

        @NotNull(message = "Ingresá el precio por hora.")
        @DecimalMin(value = "1", message = "El precio tiene que ser de al menos $ 1.")
        @DecimalMax(value = "1000000", message = "El precio no puede pasar de $ 1.000.000.")
        @Digits(integer = 7, fraction = 2, message = "El precio puede tener hasta dos decimales.")
        BigDecimal hourlyPrice,

        @NotNull(message = "Ingresá cuántos lugares hay.")
        @Min(value = 1, message = "Tiene que haber al menos un lugar.")
        @Max(value = 500, message = "No puede haber más de 500 lugares.")
        Integer capacity,

        @NotEmpty(message = "Elegí al menos un día.")
        Set<@NotNull DayOfWeek> openDays,

        @NotNull(message = "Elegí a qué hora abre.")
        LocalTime openingTime,

        @NotNull(message = "Elegí a qué hora cierra.")
        LocalTime closingTime,

        @NotNull(message = "Indicá los servicios, aunque sea una lista vacía.")
        Set<@NotNull Amenity> amenities) {

    private static final String ONE_LINE = "\\P{Cntrl}*";
    private static final String INVALID_CHARACTERS = "Hay caracteres que no se pueden usar.";
}
