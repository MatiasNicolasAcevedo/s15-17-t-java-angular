package org.example.coworkproject.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Entity
@Getter
@Setter
public class QualitiesEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_quality;

    private String QualityName;
    private boolean isActive;

    @JoinTable(
            name = "workspaces_qualities",
            joinColumns = @JoinColumn(name = "idQuality", nullable = false),
            inverseJoinColumns = @JoinColumn(name="idWorkspace", nullable = false)
    )
    @JsonIgnore
    @ManyToMany
    private List<WorkspaceEntity> workspaces;

}
