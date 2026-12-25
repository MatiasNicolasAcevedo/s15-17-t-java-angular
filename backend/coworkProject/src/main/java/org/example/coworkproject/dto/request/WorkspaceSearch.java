package org.example.coworkproject.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.example.coworkproject.entity.Amenity;
import org.springframework.format.annotation.DateTimeFormat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

/** Filters of the catalog, from the query string. What does not come does not filter. */
public record WorkspaceSearch(
        @Size(max = 60) @Pattern(regexp = NO_NULLS) String city,
        @Size(max = 80) @Pattern(regexp = NO_NULLS) String q,
        Set<Amenity> amenities,
        @DecimalMin("0") @DecimalMax("1000000") @Digits(integer = 7, fraction = 2) BigDecimal maxPrice,
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @Min(1) Integer people,
        @Min(0) Integer page,
        @Min(1) @Max(50) Integer size) {

    private static final String NO_NULLS = "[^\\x00]*";

    public WorkspaceSearch {
        amenities = amenities == null ? Set.of() : amenities;
        people = people == null ? 1 : people;
        page = page == null ? 0 : page;
        size = size == null ? 12 : size;
    }
}
