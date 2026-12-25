package org.example.coworkproject.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ReservationRequestDTO;
import org.example.coworkproject.dto.response.ReservationResponseDTO;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.service.ReservationService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** An administrator sees every reservation, but only who made one can cancel it. */
@RestController
@RequestMapping("v1/api/reservation")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping("/listOfReservations")
    public List<ReservationResponseDTO> getReservations() {
        return reservationService.getAllReservations().stream().map(ReservationResponseDTO::of).toList();
    }

    @GetMapping("/getReservationByid/{id_reservation}")
    public ReservationResponseDTO findReservationById(@PathVariable Long id_reservation, @AuthenticationPrincipal UserEntity user) {
        return ReservationResponseDTO.of(reservationService.findReservationById(id_reservation, user));
    }

    @DeleteMapping("/deleteReservation/{id_reservation}")
    public ReservationResponseDTO deleteReservation(@PathVariable Long id_reservation, @AuthenticationPrincipal UserEntity user) {
        return ReservationResponseDTO.of(reservationService.deleteReservation(id_reservation, user));
    }

    @PostMapping("/createReservation/{id_workspace}/{id_user}")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("#id_user == principal.id_user")
    public ReservationResponseDTO createReservation(@PathVariable Long id_workspace, @PathVariable Long id_user,
                                                    @Valid @RequestBody ReservationRequestDTO request) {
        return ReservationResponseDTO.of(reservationService.createReservation(
                id_workspace, id_user, request.startTime(), request.endTime(), request.numberOfPeople()));
    }

    @GetMapping("/getReservationsByUser/{id_user}")
    @PreAuthorize("#id_user == principal.id_user or hasRole('ADMIN')")
    public List<ReservationResponseDTO> getReservationsByUser(@PathVariable Long id_user) {
        return reservationService.getReservationsByUser(id_user).stream().map(ReservationResponseDTO::of).toList();
    }
}
