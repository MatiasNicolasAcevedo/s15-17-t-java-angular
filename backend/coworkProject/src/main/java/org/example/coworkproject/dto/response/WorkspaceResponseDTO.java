package org.example.coworkproject.dto.response;

import org.example.coworkproject.entity.Amenity;
import org.example.coworkproject.entity.WorkspaceEntity;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

/** `rating` is null until someone writes a review. Days and amenities always come in the same order. */
public record WorkspaceResponseDTO(Long id, String name, String city, String address, String description,
                                   BigDecimal hourlyPrice, int capacity, List<DayOfWeek> openDays,
                                   LocalTime openingTime, LocalTime closingTime, List<Amenity> amenities,
                                   List<String> images, BigDecimal rating, int reviews, boolean hidden) {

    public static WorkspaceResponseDTO of(WorkspaceEntity workspace) {
        return new WorkspaceResponseDTO(workspace.getId(), workspace.getName(), workspace.getCity(),
                workspace.getAddress(), workspace.getDescription(), workspace.getHourlyPrice(), workspace.getCapacity(),
                workspace.getOpenDays().stream().sorted().toList(), workspace.getOpeningTime(), workspace.getClosingTime(),
                workspace.getAmenities().stream().sorted().toList(), List.copyOf(workspace.getImages()),
                workspace.getRating() == null ? null : workspace.getRating().setScale(1, RoundingMode.HALF_UP),
                workspace.getReviews(), workspace.isHidden());
    }
}
