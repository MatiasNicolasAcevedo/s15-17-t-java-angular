package org.example.coworkproject.service;

import org.example.coworkproject.dto.request.ReservationRequestDTO;
import org.example.coworkproject.dto.response.AdminReservationResponseDTO;
import org.example.coworkproject.dto.response.ReservationResponseDTO;
import org.example.coworkproject.dto.response.SlotResponseDTO;
import org.example.coworkproject.entity.UserEntity;

import java.time.LocalDate;
import java.util.List;

public interface ReservationService {

    List<SlotResponseDTO> availability(long workspaceId, LocalDate date);

    ReservationResponseDTO create(ReservationRequestDTO request, UserEntity user);

    List<ReservationResponseDTO> findMine(UserEntity user);

    /** Does nothing if it was already cancelled. */
    void cancel(long reservationId, UserEntity user);

    List<AdminReservationResponseDTO> findByDate(LocalDate date);
}
