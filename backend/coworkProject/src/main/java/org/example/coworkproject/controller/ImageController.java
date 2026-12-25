package org.example.coworkproject.controller;

import lombok.RequiredArgsConstructor;
import org.example.coworkproject.entity.ImageEntity;
import org.example.coworkproject.exception.ObjectNotFoundException;
import org.example.coworkproject.helper.ImageHelper;
import org.example.coworkproject.repository.ImageRepository;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.UUID;

/** Public: an <img> cannot send a token. */
@RestController
@RequestMapping(ImageHelper.PATH)
@RequiredArgsConstructor
public class ImageController {

    private final ImageRepository images;

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> find(@PathVariable UUID id) {
        ImageEntity image = images.findById(id).orElseThrow(() -> new ObjectNotFoundException("No encontramos esa imagen."));
        // The content of an id never changes
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getContentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(image.getContent());
    }
}
