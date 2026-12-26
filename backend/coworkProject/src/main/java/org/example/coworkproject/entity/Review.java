package org.example.coworkproject.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.time.Instant;

/** What the person thought of the workspace, from 1 to 5. The comment can be missing. */
@Embeddable
public record Review(
        @Column(name = "review_rating") Short rating,
        @Column(name = "review_comment") String comment,
        @Column(name = "review_created_at") Instant createdAt) {
}
