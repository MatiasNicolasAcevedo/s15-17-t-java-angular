package org.example.coworkproject.service.impl;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.WorkspaceRequestDTO;
import org.example.coworkproject.dto.request.WorkspaceSearch;
import org.example.coworkproject.dto.response.AdminWorkspaceResponseDTO;
import org.example.coworkproject.dto.response.PageResponseDTO;
import org.example.coworkproject.dto.response.TakenSlotResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.exception.ConflictException;
import org.example.coworkproject.exception.InvalidFieldException;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.helper.ImageHelper;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.WorkspaceFilters;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.Availability;
import org.example.coworkproject.service.WorkspaceService;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WorkspaceServiceImpl implements WorkspaceService {

    private static final int MAX_IMAGES = 8;

    private final WorkspaceRepository workspaces;
    private final ReservationRepository reservations;
    private final Availability availability;
    private final ImageHelper imageHelper;
    private final Clock clock;

    /** Pages in memory, because free seats are not a column. Enough for hundreds of workspaces, not for thousands. */
    @Override
    public PageResponseDTO<WorkspaceResponseDTO> search(WorkspaceSearch search) {
        if (search.date() != null) {
            Availability.checkDate(search.date());
        }
        List<WorkspaceEntity> found = workspaces.findAll(WorkspaceFilters.of(search), Sort.by("name", "id"));
        if (search.date() != null) {
            found = withRoom(found, search.date(), search.people());
        }
        List<WorkspaceResponseDTO> items = found.stream()
                .skip((long) search.page() * search.size())
                .limit(search.size())
                .map(WorkspaceResponseDTO::of)
                .toList();
        return new PageResponseDTO<>(items, search.page(), search.size(), found.size());
    }

    @Override
    public List<AdminWorkspaceResponseDTO> findAllOn(LocalDate date) {
        Availability.checkDate(date);
        List<WorkspaceEntity> all = workspaces.findAll(Sort.by("name", "id"));
        Map<Long, List<ReservationEntity>> takingSeats = takingSeats(all, date);
        Map<Long, Long> upcoming = reservations.countUpcoming(LocalDateTime.now(clock)).stream()
                .collect(Collectors.toMap(ReservationRepository.Upcoming::workspaceId, ReservationRepository.Upcoming::reservations));
        Set<Long> withReservations = reservations.findWorkspacesWithReservations();
        return all.stream().map(workspace -> {
            List<TakenSlotResponseDTO> slots = Availability
                    .openHours(workspace, date, takingSeats.getOrDefault(workspace.getId(), List.of())).stream()
                    .map(slot -> new TakenSlotResponseDTO(slot.start().toLocalTime(), slot.end().toLocalTime(),
                            workspace.getCapacity() - slot.freeSeats()))
                    .toList();
            return new AdminWorkspaceResponseDTO(WorkspaceResponseDTO.of(workspace), slots,
                    upcoming.getOrDefault(workspace.getId(), 0L), !withReservations.contains(workspace.getId()));
        }).toList();
    }

    private Map<Long, List<ReservationEntity>> takingSeats(List<WorkspaceEntity> found, LocalDate date) {
        return reservations.findTakingSeats(found, date.atStartOfDay(), date.plusDays(1).atStartOfDay()).stream()
                .collect(Collectors.groupingBy(reservation -> reservation.getWorkspace().getId()));
    }

    private List<WorkspaceEntity> withRoom(List<WorkspaceEntity> found, LocalDate date, int people) {
        Map<Long, List<ReservationEntity>> takingSeats = takingSeats(found, date);
        return found.stream()
                .filter(w -> availability.hasRoom(w, date, takingSeats.getOrDefault(w.getId(), List.of()), people))
                .toList();
    }

    @Override
    public List<String> cities() {
        return workspaces.findCities();
    }

    @Override
    public WorkspaceResponseDTO findById(long id) {
        return WorkspaceResponseDTO.of(find(id));
    }

    @Override
    @Transactional
    public WorkspaceResponseDTO create(WorkspaceRequestDTO request) {
        WorkspaceEntity workspace = new WorkspaceEntity();
        fill(workspace, request);
        return WorkspaceResponseDTO.of(workspaces.save(workspace));
    }

    @Override
    @Transactional
    public WorkspaceResponseDTO update(long id, WorkspaceRequestDTO request) {
        WorkspaceEntity workspace = findAndLock(id);
        fill(workspace, request);
        return WorkspaceResponseDTO.of(workspace);
    }

    @Override
    @Transactional
    public WorkspaceResponseDTO addImages(long id, List<MultipartFile> images) throws IOException {
        WorkspaceEntity workspace = findAndLock(id);
        if (workspace.getImages().size() + images.size() > MAX_IMAGES) {
            throw new ConflictException("Un espacio puede tener hasta " + MAX_IMAGES + " fotos. Quitá alguna antes.");
        }
        List<String> urls = new ArrayList<>();
        for (MultipartFile image : images) {
            urls.add(imageHelper.save(image));
        }
        workspace.getImages().addAll(urls);
        return WorkspaceResponseDTO.of(workspace);
    }

    @Override
    @Transactional
    public WorkspaceResponseDTO arrangeImages(long id, List<String> images) {
        WorkspaceEntity workspace = findAndLock(id);
        List<String> current = workspace.getImages();
        if (!current.containsAll(images) || Set.copyOf(images).size() != images.size()) {
            throw new InvalidFieldException("images", "Las fotos cambiaron mientras tanto. Volvé a cargar la página.");
        }
        current.stream().filter(url -> !images.contains(url)).forEach(imageHelper::delete);
        workspace.setImages(new ArrayList<>(images));
        return WorkspaceResponseDTO.of(workspace);
    }

    @Override
    @Transactional
    public WorkspaceResponseDTO setHidden(long id, boolean hidden) {
        WorkspaceEntity workspace = findAndLock(id);
        workspace.setHidden(hidden);
        return WorkspaceResponseDTO.of(workspace);
    }

    @Override
    @Transactional
    public void delete(long id) {
        WorkspaceEntity workspace = findAndLock(id);
        if (reservations.existsByWorkspace(workspace)) {
            throw new ConflictException("No se puede borrar un espacio que tiene reservas. Podés ocultarlo.");
        }
        workspace.getImages().forEach(imageHelper::delete);
        workspaces.delete(workspace);
    }

    private static void fill(WorkspaceEntity workspace, WorkspaceRequestDTO request) {
        checkHalfHour("openingTime", request.openingTime());
        checkHalfHour("closingTime", request.closingTime());
        if (Duration.between(request.openingTime(), request.closingTime()).compareTo(Availability.MIN_DURATION) < 0) {
            throw new InvalidFieldException("closingTime", "Tiene que cerrar al menos una hora después de abrir.");
        }
        workspace.setName(request.name().strip());
        workspace.setCity(request.city().strip());
        workspace.setAddress(request.address().strip());
        workspace.setDescription(request.description().strip());
        workspace.setHourlyPrice(request.hourlyPrice());
        workspace.setCapacity(request.capacity());
        workspace.setOpeningTime(request.openingTime());
        workspace.setClosingTime(request.closingTime());
        workspace.getOpenDays().retainAll(request.openDays());
        workspace.getOpenDays().addAll(request.openDays());
        workspace.getAmenities().retainAll(request.amenities());
        workspace.getAmenities().addAll(request.amenities());
    }

    private static void checkHalfHour(String field, LocalTime time) {
        if (time.toSecondOfDay() % 1800 != 0 || time.getNano() != 0) {
            throw new InvalidFieldException(field, "Los horarios van de media en media hora.");
        }
    }

    private WorkspaceEntity find(long id) {
        return workspaces.findById(id).orElseThrow(this::notFound);
    }

    /** To change it: whoever books or changes it at the same time waits, so nobody writes over the other. */
    private WorkspaceEntity findAndLock(long id) {
        return workspaces.findAndLock(id).orElseThrow(this::notFound);
    }

    private ObjectNotFoundException notFound() {
        return new ObjectNotFoundException("No encontramos ese espacio.");
    }
}
