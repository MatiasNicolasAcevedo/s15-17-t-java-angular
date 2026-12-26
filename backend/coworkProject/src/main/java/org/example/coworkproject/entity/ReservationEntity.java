package org.example.coworkproject.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class ReservationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_reservation")
    private Long id;

    /** What the person shows on arrival. */
    private String code;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workspace_id")
    private WorkspaceEntity workspace;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserEntity user;

    /** Local time of the workspace. */
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int numberOfPeople;

    /** Copied when booking: a later change of price does not touch it. */
    private BigDecimal hourlyPrice;
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    private ReservationStatus status;
    private Instant createdAt;

    /** Null until the person writes one. */
    @Embedded
    private Review review;

    public ReservationEntity(String code, WorkspaceEntity workspace, UserEntity user,
                             LocalDateTime startTime, LocalDateTime endTime, int numberOfPeople, Instant createdAt) {
        this.code = code;
        this.workspace = workspace;
        this.user = user;
        this.startTime = startTime;
        this.endTime = endTime;
        this.numberOfPeople = numberOfPeople;
        this.hourlyPrice = workspace.getHourlyPrice();
        this.total = hourlyPrice
                .multiply(BigDecimal.valueOf(numberOfPeople))
                .multiply(BigDecimal.valueOf(Duration.between(startTime, endTime).toMinutes()))
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
        this.status = ReservationStatus.CONFIRMED;
        this.createdAt = createdAt;
    }

    /** Who was there says what they thought, once. */
    public boolean isReviewable(LocalDateTime now) {
        return status == ReservationStatus.CONFIRMED && !now.isBefore(endTime) && review == null;
    }
}
