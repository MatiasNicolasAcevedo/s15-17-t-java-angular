package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.NotNull;

import java.util.List;

/** The pictures that stay, in order. The first one is the cover. */
public record ImagesRequestDTO(@NotNull(message = "Indicá las fotos, aunque sea una lista vacía.") List<@NotNull String> images) {
}
