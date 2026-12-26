package org.example.coworkproject.dto.response;

import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.entity.WorkspaceEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

public record ReservationResponseDTO(Long id, String code, Workspace workspace, LocalDateTime startTime,
                                     LocalDateTime endTime, int numberOfPeople, BigDecimal hourlyPrice,
                                     BigDecimal total, ReservationStatus status, Instant createdAt,
                                     boolean cancellable, boolean reviewable, Review review) {

    public record Review(int rating, String comment) {

        static Review of(org.example.coworkproject.entity.Review review) {
            return review == null ? null : new Review(review.rating(), review.comment());
        }
    }

    public record Workspace(Long id, String name, String city, String address, String image) {

        static Workspace of(WorkspaceEntity workspace) {
            return new Workspace(workspace.getId(), workspace.getName(), workspace.getCity(), workspace.getAddress(),
                    workspace.getImages().isEmpty() ? null : workspace.getImages().getFirst());
        }
    }

    public static ReservationResponseDTO of(ReservationEntity reservation, LocalDateTime now) {
        return new ReservationResponseDTO(reservation.getId(), reservation.getCode(),
                Workspace.of(reservation.getWorkspace()), reservation.getStartTime(), reservation.getEndTime(),
                reservation.getNumberOfPeople(), reservation.getHourlyPrice(), reservation.getTotal(),
                reservation.getStatus(), reservation.getCreatedAt(),
                reservation.getStatus() == ReservationStatus.CONFIRMED && now.isBefore(reservation.getStartTime()),
                reservation.isReviewable(now), Review.of(reservation.getReview()));
    }
}
