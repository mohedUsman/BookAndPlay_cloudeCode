package com.booknplay.booking_services.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.EnumSet;
import java.util.Set;

/**
 * Local cache of turf info we need for the auto-generation cron.
 * Populated/refreshed whenever the owner manually creates slots,
 * so the cron has everything it needs without a cross-service auth dance.
 */
@Entity
@Table(name = "turf_ref")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TurfRef {

    @Id
    private Long turfId;

    @Column(nullable = false)
    private Long ownerId;

    @Column(nullable = false)
    private LocalTime availableFrom;

    @Column(nullable = false)
    private LocalTime availableTo;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "turf_ref_operating_days", joinColumns = @JoinColumn(name = "turf_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", length = 16, nullable = false)
    @Builder.Default
    private Set<DayOfWeek> operatingDays = EnumSet.noneOf(DayOfWeek.class);

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }
}
