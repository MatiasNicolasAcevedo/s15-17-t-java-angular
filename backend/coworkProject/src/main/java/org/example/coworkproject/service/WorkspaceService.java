package org.example.coworkproject.service;

import org.example.coworkproject.dto.request.WorkspaceRequestDTO;
import org.example.coworkproject.dto.request.WorkspaceSearch;
import org.example.coworkproject.dto.response.AdminWorkspaceResponseDTO;
import org.example.coworkproject.dto.response.PageResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

public interface WorkspaceService {

    PageResponseDTO<WorkspaceResponseDTO> search(WorkspaceSearch search);

    List<String> cities();

    WorkspaceResponseDTO findById(long id);

    WorkspaceResponseDTO create(WorkspaceRequestDTO request);

    WorkspaceResponseDTO update(long id, WorkspaceRequestDTO request);

    WorkspaceResponseDTO addImages(long id, List<MultipartFile> images) throws IOException;

    WorkspaceResponseDTO arrangeImages(long id, List<String> images);

    WorkspaceResponseDTO setHidden(long id, boolean hidden);

    void delete(long id);

    /** Hidden ones too, by name. */
    List<AdminWorkspaceResponseDTO> findAllOn(LocalDate date);
}
