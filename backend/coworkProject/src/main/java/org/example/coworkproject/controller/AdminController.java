package org.example.coworkproject.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.VisibilityRequestDTO;
import org.example.coworkproject.dto.response.AdminReservationResponseDTO;
import org.example.coworkproject.dto.response.AdminWorkspaceResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.service.ReservationService;
import org.example.coworkproject.service.WorkspaceService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.format.annotation.DateTimeFormat.ISO.DATE;

/** What only an administrator sees or decides (SecurityConfig). Editing a workspace is in WorkspaceController. */
@RestController
@RequestMapping("/v1/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ReservationService reservationService;
    private final WorkspaceService workspaceService;

    @GetMapping("/reservations")
    public List<AdminReservationResponseDTO> reservations(@RequestParam @DateTimeFormat(iso = DATE) LocalDate date) {
        return reservationService.findByDate(date);
    }

    @GetMapping("/workspaces")
    public List<AdminWorkspaceResponseDTO> workspaces(@RequestParam @DateTimeFormat(iso = DATE) LocalDate date) {
        return workspaceService.findAllOn(date);
    }

    @PutMapping("/workspaces/{id}/visibility")
    public WorkspaceResponseDTO setHidden(@PathVariable long id, @Valid @RequestBody VisibilityRequestDTO request) {
        return workspaceService.setHidden(id, request.hidden());
    }
}
