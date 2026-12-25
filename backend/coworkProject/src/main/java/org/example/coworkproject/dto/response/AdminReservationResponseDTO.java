package org.example.coworkproject.dto.response;

import com.fasterxml.jackson.annotation.JsonUnwrapped;
import org.example.coworkproject.entity.UserEntity;

/** The same reservation plus who made it. Only for ADMIN. */
public record AdminReservationResponseDTO(@JsonUnwrapped ReservationResponseDTO reservation, Person user) {

    public record Person(Long id, String fullName, String email) {

        public static Person of(UserEntity user) {
            return new Person(user.getId(), user.getFullName(), user.getEmail());
        }
    }
}
