package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotNull;

public record VisibilityRequestDTO(@NotNull(message = "Indicá si se oculta.") Boolean hidden) {
}
