package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ReservationRequestDTO;
import org.example.coworkproject.dto.request.ReviewRequestDTO;
import org.example.coworkproject.dto.response.AdminReservationResponseDTO;
import org.example.coworkproject.dto.response.ReservationResponseDTO;
import org.example.coworkproject.dto.response.ReviewResponseDTO;
import org.example.coworkproject.dto.response.SlotResponseDTO;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.ReservationStatus;
import org.example.coworkproject.entity.Review;
import org.example.coworkproject.entity.UserEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.exception.ConflictException;
import org.example.coworkproject.exception.InvalidTimeException;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.UserRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.Availability;
import org.example.coworkproject.service.ReservationCode;
import org.example.coworkproject.service.ReservationService;
import org.example.coworkproject.service.SeatMap;
import org.springframework.data.domain.Limit;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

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

    private static final int LATEST_REVIEWS = 20;

    private final ReservationRepository reservations;
    private final WorkspaceRepository workspaces;
    private final UserRepository users;
    private final Availability availability;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    @Override
    public List<SlotResponseDTO> availability(long workspaceId, LocalDate date) {
        Availability.checkDate(date);
        WorkspaceEntity workspace = workspaces.findById(workspaceId).orElseThrow(this::workspaceNotFound);
        var takingSeats = reservations.findTakingSeats(List.of(workspace), date.atStartOfDay(), date.plusDays(1).atStartOfDay());
        return availability.slots(workspace, date, takingSeats).stream()
                .map(slot -> new SlotResponseDTO(slot.start().toLocalTime(), slot.end().toLocalTime(), slot.freeSeats()))
                .toList();
    }

    @Override
    @Transactional
    public ReservationResponseDTO create(ReservationRequestDTO request, UserEntity user) {
        // From here until the end nobody else books this workspace, so the seats counted are still there when saving
        WorkspaceEntity workspace = workspaces.findAndLock(request.workspaceId()).orElseThrow(this::workspaceNotFound);
        if (workspace.isHidden()) {
            throw new ConflictException("Este espacio ya no recibe reservas.");
        }
        LocalDateTime start = request.startTime();
        LocalDateTime end = request.endTime();
        LocalDateTime now = LocalDateTime.now(clock);
        checkTime(workspace, start, end, now);

        boolean fits = SeatMap.of(workspace.getCapacity(), reservations.findTakingSeats(List.of(workspace), start, end), start, end)
                .stream().allMatch(slot -> slot.freeSeats() >= request.numberOfPeople());
        if (!fits) {
            throw new ConflictException("No quedan lugares para esa cantidad de personas en ese horario.");
        }

        ReservationEntity reservation = reservations.save(new ReservationEntity(newCode(), workspace,
                users.getReferenceById(user.getId()), start, end, request.numberOfPeople(), clock.instant()));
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
        ReservationEntity reservation = findOwn(reservationId, user);
        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            return;
        }
        if (!LocalDateTime.now(clock).isBefore(reservation.getStartTime())) {
            throw new ConflictException("La reserva ya empezó y no se puede cancelar.");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);
    }

    @Override
    @Transactional
    public ReservationResponseDTO review(long reservationId, ReviewRequestDTO request, UserEntity user) {
        ReservationEntity reservation = findOwn(reservationId, user);
        LocalDateTime now = LocalDateTime.now(clock);
        if (reservation.getReview() != null) {
            throw new ConflictException("Ya opinaste sobre esta reserva.");
        }
        if (!reservation.isReviewable(now)) {
            throw new ConflictException("Se puede opinar cuando la reserva termina, si no la cancelaste.");
        }
        String comment = StringUtils.hasText(request.comment()) ? request.comment().strip() : null;
        reservation.setReview(new Review(request.rating(), comment, clock.instant()));
        return ReservationResponseDTO.of(reservation, now);
    }

    @Override
    public List<ReviewResponseDTO> reviews(long workspaceId) {
        if (!workspaces.existsById(workspaceId)) {
            throw workspaceNotFound();
        }
        return reservations.findReviewed(workspaceId, Limit.of(LATEST_REVIEWS)).stream().map(ReviewResponseDTO::of).toList();
    }

    /** Locked: whoever sends the same thing twice at once waits and gets the answer of the second time. */
    private ReservationEntity findOwn(long reservationId, UserEntity user) {
        ReservationEntity reservation = reservations.findAndLock(reservationId)
                .orElseThrow(() -> new ObjectNotFoundException("No encontramos esa reserva."));
        if (reservation.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("Not the owner of the reservation");
        }
        return reservation;
    }

    @Override
    public List<AdminReservationResponseDTO> findByDate(LocalDate date) {
        Availability.checkDate(date);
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
        if (Duration.between(start, end).compareTo(Availability.MIN_DURATION) < 0) {
            throw new InvalidTimeException("La reserva tiene que durar al menos una hora.");
        }
        if (start.isBefore(now)) {
            throw new InvalidTimeException("Ese horario ya pasó.");
        }
        if (!Availability.isBookable(start, now)) {
            throw new InvalidTimeException("Se puede reservar hasta " + Availability.MAX_DAYS_AHEAD + " días antes.");
        }
        if (!workspace.getOpenDays().contains(start.getDayOfWeek())
                || start.toLocalTime().isBefore(workspace.getOpeningTime())
                || end.toLocalTime().isAfter(workspace.getClosingTime())) {
            throw new InvalidTimeException("El espacio está cerrado en ese horario.");
        }
    }

    private static boolean isHalfHour(LocalDateTime time) {
        return time.getMinute() % 30 == 0 && time.getSecond() == 0 && time.getNano() == 0;
    }

    private String newCode() {
        String code;
        do {
            code = ReservationCode.next(random);
        } while (reservations.existsByCode(code));
        return code;
    }

    private ObjectNotFoundException workspaceNotFound() {
        return new ObjectNotFoundException("No encontramos ese espacio.");
    }
}
