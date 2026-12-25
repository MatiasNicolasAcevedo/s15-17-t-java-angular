package org.example.coworkproject.dto.response;

import java.util.List;

public record PageResponseDTO<T>(List<T> items, int page, int size, int total) {
}
