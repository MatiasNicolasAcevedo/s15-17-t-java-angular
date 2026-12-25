package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequestDTO(
        @NotBlank(message = "Ingresá tu email.")
        @Size(max = 50, message = "El email no puede tener más de 50 caracteres.")
        @Pattern(regexp = "[^\\s\\p{Cntrl}@]+@[^\\s\\p{Cntrl}@]+\\.[a-zA-Z]{2,}", message = "Ingresá un email válido.")
        String email,

        // 72 bytes is what BCrypt reads
        @NotBlank(message = "Ingresá una contraseña.")
        @Size(min = 6, max = 72, message = "La contraseña debe tener entre 6 y 72 caracteres.")
        @Pattern(regexp = PASSWORD_PATTERN, message = PASSWORD_MESSAGE)
        String password,

        @NotBlank(message = "Ingresá tu nombre.")
        @Size(max = 50, message = "El nombre no puede tener más de 50 caracteres.")
        @Pattern(regexp = NAME_PATTERN, message = NAME_MESSAGE)
        String fullName) {

    public static final String NAME_PATTERN = "[\\p{L}\\p{M}][\\p{L}\\p{M} .'’-]*";
    public static final String NAME_MESSAGE = "El nombre solo puede tener letras y espacios.";
    static final String PASSWORD_PATTERN = "(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]+";
    static final String PASSWORD_MESSAGE = "Usá al menos una mayúscula, un número y uno de estos signos: @ $ ! % * ? &";

    /** Without the password. */
    @Override
    public String toString() {
        return "RegisterRequestDTO[email=" + email + ", fullName=" + fullName + "]";
    }
}
