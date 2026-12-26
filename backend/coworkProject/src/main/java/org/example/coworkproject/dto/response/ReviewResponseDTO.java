package org.example.coworkproject.dto.response;

import org.example.coworkproject.entity.ReservationEntity;

import java.time.Instant;

/** What everyone sees. Of the author, only the first name and an initial. */
public record ReviewResponseDTO(Long id, String author, int rating, String comment, Instant createdAt) {

    public static ReviewResponseDTO of(ReservationEntity reservation) {
        var review = reservation.getReview();
        return new ReviewResponseDTO(reservation.getId(), shortName(reservation.getUser().getFullName()),
                review.rating(), review.comment(), review.createdAt());
    }

    private static String shortName(String fullName) {
        String[] names = fullName.strip().split("\\s+");
        if (names.length == 1) {
            return names[0];
        }
        String last = names[names.length - 1];
        return names[0] + " " + last.substring(0, last.offsetByCodePoints(0, 1)) + ".";
    }
}
