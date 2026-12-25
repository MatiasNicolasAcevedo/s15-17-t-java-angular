package org.example.coworkproject.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
public class WorkspaceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_workspace;

    private String workspaceName;
    private String address;
    private BigDecimal pricePerHour;
    private String description;
    private int capacity;
    private String mainImage;

    @ElementCollection
    private List<String> workspaceImages;

    @ElementCollection
    @Enumerated(EnumType.STRING)
    private Set<DayOfWeek> openDays;

    private LocalTime openingTime;
    private LocalTime closingTime;

    @ManyToMany(mappedBy = "workspaces")
    private List<QualitiesEntity> qualities;
}
