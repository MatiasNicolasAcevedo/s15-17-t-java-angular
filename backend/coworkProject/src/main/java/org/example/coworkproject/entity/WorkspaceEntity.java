package org.example.coworkproject.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import lombok.Getter;
import lombok.Setter;

import org.hibernate.annotations.Formula;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Entity
@Getter
@Setter
public class WorkspaceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String city;
    private String address;
    private String description;

    /** Per person. */
    private BigDecimal hourlyPrice;

    /** Seats. */
    private int capacity;

    @ElementCollection
    @CollectionTable(name = "workspace_open_day", joinColumns = @JoinColumn(name = "workspace_id"))
    @Column(name = "day")
    @Enumerated(EnumType.STRING)
    private Set<DayOfWeek> openDays = EnumSet.noneOf(DayOfWeek.class);

    private LocalTime openingTime;
    private LocalTime closingTime;

    @ElementCollection
    @CollectionTable(name = "workspace_amenity", joinColumns = @JoinColumn(name = "workspace_id"))
    @Column(name = "amenity")
    @Enumerated(EnumType.STRING)
    private Set<Amenity> amenities = EnumSet.noneOf(Amenity.class);

    /** The first one is the cover. */
    @ElementCollection
    @CollectionTable(name = "workspace_image", joinColumns = @JoinColumn(name = "workspace_id"))
    @OrderColumn(name = "position")
    @Column(name = "url")
    private List<String> images = new ArrayList<>();

    /** Not offered any more: nobody finds it or books it, and its reservations stay. */
    private boolean hidden;

    /** Average of its reviews; null without any. */
    @Formula("(select avg(r.review_rating) from reservation_entity r where r.workspace_id = id)")
    private BigDecimal rating;

    @Formula("(select count(r.review_rating) from reservation_entity r where r.workspace_id = id)")
    private int reviews;
}
