package org.example.coworkproject.controller;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.dto.request.QualitiesRequestDTO;
import org.example.coworkproject.dto.response.QualitiesResponseDTO;
import org.example.coworkproject.dto.response.WorkspaceResponseDTO;
import org.example.coworkproject.service.QualitiesService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Anyone with a session reads; only ADMIN writes (SecurityConfig). */
@RestController
@RequestMapping("v1/api/qualities")
@RequiredArgsConstructor
public class QualitiesController {

    private final QualitiesService qualitiesService;

    @GetMapping("/listOfQualities")
    public List<QualitiesResponseDTO> getAllQualities() {
        return qualitiesService.getAllQualities();
    }

    @GetMapping("/getQualityById/{id_qualities}")
    public QualitiesResponseDTO findQualityById(@PathVariable Long id_qualities) {
        return qualitiesService.getQualityById(id_qualities);
    }

    @PostMapping("/createQuality")
    @ResponseStatus(HttpStatus.CREATED)
    public QualitiesResponseDTO createQuality(@RequestBody QualitiesRequestDTO request) {
        return qualitiesService.createQuality(request);
    }

    @GetMapping("/getWorkspacesByQuality/{id_quality}")
    public List<WorkspaceResponseDTO> getWorkspacesByQuality(@PathVariable Long id_quality) {
        return qualitiesService.getWorkspacesByQuality(id_quality);
    }

    @PutMapping("/updateQuality/{id_qualities}")
    public QualitiesResponseDTO update(@PathVariable Long id_qualities, @RequestBody QualitiesRequestDTO request) {
        return qualitiesService.updateQuality(id_qualities, request);
    }

    @DeleteMapping("/deleteQuality/{id_qualities}")
    public QualitiesResponseDTO deleteQuality(@PathVariable Long id_qualities) {
        return qualitiesService.deleteQuality(id_qualities);
    }
}
