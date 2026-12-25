package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Only checks that both came: any other mistake answers like a wrong password. */
public record LoginRequestDTO(
        @NotBlank(message = "Ingresá tu email.")
        @Pattern(regexp = "\\P{Cntrl}*", message = "Ingresá un email válido.") String email,
        @NotBlank(message = "Ingresá tu contraseña.") String password) {

    /** Without the password. */
    @Override
    public String toString() {
        return "LoginRequestDTO[email=" + email + "]";
    }
}
