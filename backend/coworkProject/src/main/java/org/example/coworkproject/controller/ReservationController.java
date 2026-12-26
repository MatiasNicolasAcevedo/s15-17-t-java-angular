package org.example.coworkproject.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ReservationRequestDTO;
import org.example.coworkproject.dto.request.ReviewRequestDTO;
import org.example.coworkproject.dto.response.AdminReservationResponseDTO;
import org.example.coworkproject.dto.response.ReservationResponseDTO;
import org.example.coworkproject.dto.response.ReviewResponseDTO;
import org.example.coworkproject.dto.response.SlotResponseDTO;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.service.ReservationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.format.annotation.DateTimeFormat.ISO.DATE;

/** An administrator sees every reservation, but only who made one can cancel or review it. */
@RestController
@RequestMapping("/v1/api")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping("/workspaces/{id}/availability")
    public List<SlotResponseDTO> availability(@PathVariable long id, @RequestParam @DateTimeFormat(iso = DATE) LocalDate date) {
        return reservationService.availability(id, date);
    }

    @PostMapping("/reservations")
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponseDTO create(@Valid @RequestBody ReservationRequestDTO request, @AuthenticationPrincipal UserEntity user) {
        return reservationService.create(request, user);
    }

    @GetMapping("/reservations/mine")
    public List<ReservationResponseDTO> mine(@AuthenticationPrincipal UserEntity user) {
        return reservationService.findMine(user);
    }

    @DeleteMapping("/reservations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable long id, @AuthenticationPrincipal UserEntity user) {
        reservationService.cancel(id, user);
    }

    @PostMapping("/reservations/{id}/review")
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponseDTO review(@PathVariable long id, @Valid @RequestBody ReviewRequestDTO request,
                                         @AuthenticationPrincipal UserEntity user) {
        return reservationService.review(id, request, user);
    }

    @GetMapping("/workspaces/{id}/reviews")
    public List<ReviewResponseDTO> reviews(@PathVariable long id) {
        return reservationService.reviews(id);
    }

    @GetMapping("/admin/reservations")
    public List<AdminReservationResponseDTO> byDate(@RequestParam @DateTimeFormat(iso = DATE) LocalDate date) {
        return reservationService.findByDate(date);
    }
}
