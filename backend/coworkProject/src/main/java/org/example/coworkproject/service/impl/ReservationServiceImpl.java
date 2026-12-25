package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ReservationRequestDTO;
import org.example.coworkproject.dto.response.AdminReservationResponseDTO;
import org.example.coworkproject.dto.response.ReservationResponseDTO;
import org.example.coworkproject.dto.response.SlotResponseDTO;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.exception.ConflictException;
import org.example.coworkproject.exception.InvalidTimeException;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.ReservationService;
import org.example.coworkproject.service.SeatMap;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** Rules in docs/specs/reservations.md. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReservationServiceImpl implements ReservationService {

    private static final Duration MIN_DURATION = Duration.ofHours(1);
    private static final int MAX_DAYS_AHEAD = 90;
    /** Without the characters that look alike: 0 and O, 1, I and L. */
    private static final String CODE_CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final int CODE_LENGTH = 6;

    private final ReservationRepository reservations;
    private final WorkspaceRepository workspaces;
    private final UserRepository users;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    @Override
    public List<SlotResponseDTO> availability(long workspaceId, LocalDate date) {
        WorkspaceEntity workspace = workspaces.findById(workspaceId).orElseThrow(this::workspaceNotFound);
        if (!opensOn(workspace, date)) {
            return List.of();
        }
        LocalDateTime opening = date.atTime(workspace.getOpeningTime());
        LocalDateTime closing = date.atTime(workspace.getClosingTime());
        LocalDateTime now = LocalDateTime.now(clock);

        return SeatMap.of(workspace.getCapacity(), reservations.findTakingSeats(workspace, opening, closing), opening, closing)
                .stream()
                .map(slot -> new SlotResponseDTO(slot.start().toLocalTime(), slot.end().toLocalTime(),
                        isBookable(slot.start(), now) ? slot.freeSeats() : 0))
                .toList();
    }

    @Override
    @Transactional
    public ReservationResponseDTO create(ReservationRequestDTO request, UserEntity user) {
        // From here until the end nobody else books this workspace, so the seats counted are still there when saving
        WorkspaceEntity workspace = workspaces.findAndLock(request.workspaceId()).orElseThrow(this::workspaceNotFound);
        LocalDateTime start = request.startTime();
        LocalDateTime end = request.endTime();
        LocalDateTime now = LocalDateTime.now(clock);
        checkTime(workspace, start, end, now);

        boolean fits = SeatMap.of(workspace.getCapacity(), reservations.findTakingSeats(workspace, start, end), start, end)
                .stream().allMatch(slot -> slot.freeSeats() >= request.numberOfPeople());
        if (!fits) {
            throw new ConflictException("No quedan lugares para esa cantidad de personas en ese horario.");
        }

        ReservationEntity reservation = reservations.save(ReservationEntity.builder()
                .code(newCode())
                .workspace(workspace)
                .user(users.getReferenceById(user.getId()))
                .startTime(start)
                .endTime(end)
                .numberOfPeople(request.numberOfPeople())
                .hourlyPrice(workspace.getPricePerHour())
                .total(total(workspace.getPricePerHour(), request.numberOfPeople(), Duration.between(start, end)))
                .status(ReservationStatus.CONFIRMED)
                .createdAt(clock.instant())
                .build());
        return ReservationResponseDTO.of(reservation, now);
    }

    @Override
    public List<ReservationResponseDTO> findMine(UserEntity user) {
        LocalDateTime now = LocalDateTime.now(clock);
        return reservations.findByUser(user.getId()).stream().map(r -> ReservationResponseDTO.of(r, now)).toList();
    }

    @Override
    @Transactional
    public void cancel(long reservationId, UserEntity user) {
        ReservationEntity reservation = reservations.findById(reservationId)
                .orElseThrow(() -> new ObjectNotFoundException("No encontramos esa reserva."));
        if (reservation.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("Not the owner of the reservation");
        }
        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            return;
        }
        if (!LocalDateTime.now(clock).isBefore(reservation.getStartTime())) {
            throw new ConflictException("La reserva ya empezó y no se puede cancelar.");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);
    }

    @Override
    public List<AdminReservationResponseDTO> findByDate(LocalDate date) {
        LocalDateTime now = LocalDateTime.now(clock);
        return reservations.findStartingBetween(date.atStartOfDay(), date.plusDays(1).atStartOfDay()).stream()
                .map(r -> new AdminReservationResponseDTO(
                        ReservationResponseDTO.of(r, now), AdminReservationResponseDTO.Person.of(r.getUser())))
                .toList();
    }

    private static void checkTime(WorkspaceEntity workspace, LocalDateTime start, LocalDateTime end, LocalDateTime now) {
        if (!isHalfHour(start) || !isHalfHour(end)) {
            throw new InvalidTimeException("Los horarios van de media en media hora.");
        }
        if (!start.toLocalDate().equals(end.toLocalDate())) {
            throw new InvalidTimeException("La reserva tiene que empezar y terminar el mismo día.");
        }
        if (Duration.between(start, end).compareTo(MIN_DURATION) < 0) {
            throw new InvalidTimeException("La reserva tiene que durar al menos una hora.");
        }
        if (start.isBefore(now)) {
            throw new InvalidTimeException("Ese horario ya pasó.");
        }
        if (!isBookable(start, now)) {
            throw new InvalidTimeException("Se puede reservar hasta " + MAX_DAYS_AHEAD + " días antes.");
        }
        if (!opensOn(workspace, start.toLocalDate())
                || start.toLocalTime().isBefore(workspace.getOpeningTime())
                || end.toLocalTime().isAfter(workspace.getClosingTime())) {
            throw new InvalidTimeException("El espacio está cerrado en ese horario.");
        }
    }

    private static boolean isHalfHour(LocalDateTime time) {
        return time.getMinute() % 30 == 0 && time.getSecond() == 0 && time.getNano() == 0;
    }

    private static boolean isBookable(LocalDateTime start, LocalDateTime now) {
        return !start.isBefore(now) && !start.toLocalDate().isAfter(now.toLocalDate().plusDays(MAX_DAYS_AHEAD));
    }

    private static boolean opensOn(WorkspaceEntity workspace, LocalDate date) {
        return workspace.getOpeningTime() != null && workspace.getClosingTime() != null
                && workspace.getOpenDays().contains(date.getDayOfWeek());
    }

    private static BigDecimal total(BigDecimal hourlyPrice, int people, Duration duration) {
        return hourlyPrice
                .multiply(BigDecimal.valueOf(people))
                .multiply(BigDecimal.valueOf(duration.toMinutes()))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
    }

    private String newCode() {
        String code;
        do {
            code = random.ints(CODE_LENGTH, 0, CODE_CHARACTERS.length())
                    .collect(StringBuilder::new, (text, i) -> text.append(CODE_CHARACTERS.charAt(i)), StringBuilder::append)
                    .toString();
        } while (reservations.existsByCode(code));
        return code;
    }

    private ObjectNotFoundException workspaceNotFound() {
        return new ObjectNotFoundException("No encontramos ese espacio.");
    }
}
