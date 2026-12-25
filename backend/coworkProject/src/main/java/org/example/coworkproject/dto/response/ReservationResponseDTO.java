package org.example.coworkproject.dto.response;

import org.example.coworkproject.entity.ReservationEntity;

import java.time.LocalDateTime;

public record ReservationResponseDTO(Long id_reservation, LocalDateTime startTime, LocalDateTime endTime,
                                     double price, int numberOfPeople) {

    public static ReservationResponseDTO of(ReservationEntity reservation) {
        return new ReservationResponseDTO(reservation.getId_reservation(), reservation.getStartTime(),
                reservation.getEndTime(), reservation.getPrice(), reservation.getNumberOfPeople());
    }
}
