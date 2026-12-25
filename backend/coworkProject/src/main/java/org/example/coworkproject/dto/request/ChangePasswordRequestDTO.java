package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequestDTO(
        @NotBlank(message = "Ingresá tu contraseña actual.")
        String currentPassword,

        @NotBlank(message = "Ingresá una contraseña nueva.")
        @Size(min = 6, max = 72, message = "La contraseña debe tener entre 6 y 72 caracteres.")
        @Pattern(regexp = RegisterRequestDTO.PASSWORD_PATTERN, message = RegisterRequestDTO.PASSWORD_MESSAGE)
        String password) {

    /** Without the passwords. */
    @Override
    public String toString() {
        return "ChangePasswordRequestDTO[]";
    }
}
