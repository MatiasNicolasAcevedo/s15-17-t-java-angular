package org.example.coworkproject.service.impl;

import java.io.IOException;
import org.example.coworkproject.dto.request.WorkspaceRequestDTO;
import org.example.coworkproject.dto.response.QualitiesResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.entity.QualitiesEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.example.coworkproject.exception.ConflictException;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.helper.ImageHelper;
import org.example.coworkproject.mapper.QualitiesMapper;
import org.example.coworkproject.mapper.WorkspaceMapper;
import org.example.coworkproject.repository.QualitiesRepository;
import org.example.coworkproject.repository.ReservationRepository;
import org.example.coworkproject.repository.WorkspaceRepository;
import org.example.coworkproject.service.WorkspaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;


@Service
public class WorkspaceServiceImpl implements WorkspaceService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private WorkspaceRepository workspaceRepository;

    @Autowired
    private QualitiesRepository qualitiesRepository;

    @Autowired
    private WorkspaceMapper workspaceMapper;

    @Autowired
    private ImageHelper imageHelper;

    @Autowired
    private QualitiesMapper qualitiesMapper;

    @Override
    public List<WorkspaceResponseDTO> getAllWorkspaces() {

        List<WorkspaceEntity> workspaces = workspaceRepository.findAll();

        return workspaceMapper.workspacesToWorkspacesResponseDTO(workspaces);
    }

    @Override
    public WorkspaceResponseDTO getWorkspaceById(Long id_workspace) {

        WorkspaceEntity workspace = find(id_workspace);
        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Override
    public WorkspaceResponseDTO addQualityToWorkspace(Long id_workspace, Long id_quality) {

        WorkspaceEntity workspace = find(id_workspace);
        QualitiesEntity quality = findQuality(id_quality);

        if (!workspace.getQualities().contains(quality)) {
            workspace.getQualities().add(quality);
            quality.getWorkspaces().add(workspace);
            qualitiesRepository.save(quality);
        }
        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Override
    public WorkspaceResponseDTO removeQualityFromWorkspace(Long id_workspace, Long id_quality) {

        WorkspaceEntity workspace = find(id_workspace);
        QualitiesEntity quality = findQuality(id_quality);

        workspace.getQualities().remove(quality);
        quality.getWorkspaces().remove(workspace);
        qualitiesRepository.save(quality);
        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Override
    public WorkspaceResponseDTO createWorkspace(WorkspaceRequestDTO workspaceRequestDTO) {

        WorkspaceEntity workspace = workspaceMapper.workspaceRequestDTOToWorkspace(workspaceRequestDTO);
        WorkspaceEntity createdWorkspace = workspaceRepository.save(workspace);

        return workspaceMapper.workspaceToWorkspaceResponseDTO(createdWorkspace);
    }

    @Override
    public WorkspaceResponseDTO updateWorkspace(Long id_workspace, WorkspaceRequestDTO updatedWorkspaceRequestDTO) {

        WorkspaceEntity workspace = find(id_workspace);

        workspace.setPricePerHour(updatedWorkspaceRequestDTO.getPricePerHour());
        workspace.setOpenDays(updatedWorkspaceRequestDTO.getOpenDays());
        workspace.setAddress(updatedWorkspaceRequestDTO.getAddress());
        workspace.setWorkspaceName(updatedWorkspaceRequestDTO.getWorkspaceName());
        workspace.setDescription(updatedWorkspaceRequestDTO.getDescription());
        workspace.setOpeningTime(updatedWorkspaceRequestDTO.getOpeningTime());
        workspace.setClosingTime(updatedWorkspaceRequestDTO.getClosingTime());
        workspace.setCapacity(updatedWorkspaceRequestDTO.getCapacity());

        workspaceRepository.save(workspace);

        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Override
    public WorkspaceResponseDTO addImages(Long id_workspace, List<MultipartFile> images) throws IOException {

        WorkspaceEntity workspace = find(id_workspace);

        for (MultipartFile image : images) {
            workspace.getWorkspaceImages().add(imageHelper.save(image));
        }

        workspaceRepository.save(workspace);

        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }


    @Override
    public WorkspaceResponseDTO addMainImage(Long id_workspace, MultipartFile mainImage) throws IOException {

        WorkspaceEntity workspace = find(id_workspace);

        workspace.setMainImage(imageHelper.save(mainImage));

        workspaceRepository.save(workspace);

        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Transactional
    @Override
    public WorkspaceResponseDTO deleteWorkspace(Long id_workspace) {

        WorkspaceEntity workspace = find(id_workspace);

        if (reservationRepository.existsByWorkspace(workspace)) {
            throw new ConflictException("No se puede borrar un espacio que tiene reservas.");
        }

        // Desasociar de todas las cualidades relacionadas
        for (QualitiesEntity quality : workspace.getQualities()) {
            quality.getWorkspaces().remove(workspace);
        }
        workspace.getQualities().clear();

        // Eliminar el workspace
        workspaceRepository.delete(workspace);

        return workspaceMapper.workspaceToWorkspaceResponseDTO(workspace);
    }

    @Override
    public List<QualitiesResponseDTO> getQualitiesByWorkspace(Long id_workspace) {

        List<QualitiesEntity> qualities = find(id_workspace).getQualities();
        return qualitiesMapper.qualitiesToQualitiesResponseDTO(qualities);
    }

    private WorkspaceEntity find(Long id_workspace) {
        return workspaceRepository.findById(id_workspace)
                .orElseThrow(() -> new ObjectNotFoundException("No encontramos ese espacio."));
    }

    private QualitiesEntity findQuality(Long id_quality) {
        return qualitiesRepository.findById(id_quality)
                .orElseThrow(() -> new ObjectNotFoundException("No encontramos ese servicio."));
    }
}
