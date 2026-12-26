package org.example.coworkproject.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

/** An uploaded picture. It lives in the database, so that the app needs nothing else to run or to back up. */
@Entity
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ImageEntity {

    @Id
    private UUID id;
    private String contentType;
    private byte[] content;
}
