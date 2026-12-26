package org.example.coworkproject.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.ImagesRequestDTO;
import org.example.coworkproject.dto.request.WorkspaceRequestDTO;
import org.example.coworkproject.dto.request.WorkspaceSearch;
import org.example.coworkproject.dto.response.PageResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.service.WorkspaceService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/** Anyone reads; only ADMIN writes (SecurityConfig). */
@RestController
@RequestMapping("/v1/api/workspaces")
@RequiredArgsConstructor
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    @GetMapping
    public PageResponseDTO<WorkspaceResponseDTO> search(@Valid WorkspaceSearch search) {
        return workspaceService.search(search);
    }

    @GetMapping("/cities")
    public List<String> cities() {
        return workspaceService.cities();
    }

    @GetMapping("/{id}")
    public WorkspaceResponseDTO findById(@PathVariable long id) {
        return workspaceService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkspaceResponseDTO create(@Valid @RequestBody WorkspaceRequestDTO request) {
        return workspaceService.create(request);
    }

    @PutMapping("/{id}")
    public WorkspaceResponseDTO update(@PathVariable long id, @Valid @RequestBody WorkspaceRequestDTO request) {
        return workspaceService.update(id, request);
    }

    @PostMapping("/{id}/images")
    public WorkspaceResponseDTO addImages(@PathVariable long id, @RequestParam List<MultipartFile> images) throws IOException {
        return workspaceService.addImages(id, images);
    }

    /** Takes out the ones that are missing. */
    @PutMapping("/{id}/images")
    public WorkspaceResponseDTO arrangeImages(@PathVariable long id, @Valid @RequestBody ImagesRequestDTO request) {
        return workspaceService.arrangeImages(id, request.images());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        workspaceService.delete(id);
    }
}
