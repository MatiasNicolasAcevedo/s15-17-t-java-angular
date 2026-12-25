package org.example.coworkproject.controller;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.WorkspaceRequestDTO;
import org.example.coworkproject.dto.response.QualitiesResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.service.WorkspaceService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

/** Anyone with a session reads; only ADMIN writes (SecurityConfig). */
@RestController
@RequestMapping("v1/api/workspace")
@RequiredArgsConstructor
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    @GetMapping("/listOfWorkspaces")
    public List<WorkspaceResponseDTO> getAllWorkspaces() {
        return workspaceService.getAllWorkspaces();
    }

    @GetMapping("/getWorkspaceById/{id_workspace}")
    public WorkspaceResponseDTO getWorkspaceById(@PathVariable Long id_workspace) {
        return workspaceService.getWorkspaceById(id_workspace);
    }

    @PostMapping("/createWorkspace")
    @ResponseStatus(HttpStatus.CREATED)
    public WorkspaceResponseDTO create(@RequestBody WorkspaceRequestDTO request) {
        return workspaceService.createWorkspace(request);
    }

    @PostMapping("/addQualityToWorkspace/{id_workspace}/{id_quality}")
    public WorkspaceResponseDTO addQualityToWorkspace(@PathVariable Long id_workspace, @PathVariable Long id_quality) {
        return workspaceService.addQualityToWorkspace(id_workspace, id_quality);
    }

    @PostMapping("/removeQualityFromWorkspace/{id_workspace}/{id_quality}")
    public WorkspaceResponseDTO removeQualityFromWorkspace(@PathVariable Long id_workspace, @PathVariable Long id_quality) {
        return workspaceService.removeQualityFromWorkspace(id_workspace, id_quality);
    }

    @PutMapping("/updateWorkspace/{id_workspace}")
    public WorkspaceResponseDTO update(@PathVariable Long id_workspace, @RequestBody WorkspaceRequestDTO request) {
        return workspaceService.updateWorkspace(id_workspace, request);
    }

    @PostMapping("/addImages/{id_workspace}")
    public WorkspaceResponseDTO addImages(@PathVariable Long id_workspace,
                                          @RequestParam("images") List<MultipartFile> images) throws IOException {
        return workspaceService.addImages(id_workspace, images);
    }

    @PostMapping("/addMainImage/{id_workspace}")
    public WorkspaceResponseDTO addMainImage(@PathVariable Long id_workspace,
                                             @RequestParam("mainImage") MultipartFile mainImage) throws IOException {
        return workspaceService.addMainImage(id_workspace, mainImage);
    }

    @GetMapping("/getQualitiesByWorkspace/{id_workspace}")
    public List<QualitiesResponseDTO> getQualitiesByWorkspace(@PathVariable Long id_workspace) {
        return workspaceService.getQualitiesByWorkspace(id_workspace);
    }

    @DeleteMapping("/deleteWorkspace/{id_workspace}")
    public WorkspaceResponseDTO deleteWorkspace(@PathVariable Long id_workspace) {
        return workspaceService.deleteWorkspace(id_workspace);
    }
}
