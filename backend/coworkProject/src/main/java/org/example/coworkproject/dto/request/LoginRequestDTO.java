package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotBlank;

/** Only checks that both came: any other mistake answers like a wrong password. */
public record LoginRequestDTO(
        @NotBlank(message = "Ingresá tu email.") String email,
        @NotBlank(message = "Ingresá tu contraseña.") String password) {

    /** Without the password. */
    @Override
    public String toString() {
        return "LoginRequestDTO[email=" + email + "]";
    }
}
