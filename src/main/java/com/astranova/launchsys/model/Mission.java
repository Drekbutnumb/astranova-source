package com.astranova.launchsys.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "missions")
@Data
@EqualsAndHashCode(exclude = {"missionPayloads"})
@ToString(exclude = {"missionPayloads", "pad", "rocket"})
@EntityListeners(AuditingEntityListener.class)
public class Mission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Mission code is required")
    @Pattern(regexp = "^[A-Z0-9\\-]+$", message = "Mission code must contain only uppercase letters, numbers, and hyphens")
    @Column(nullable = false, unique = true)
    private String code;

    @NotNull(message = "Window start is required")
    @Future(message = "Window start must be in the future")
    @Column(name = "window_start", nullable = false)
    private LocalDateTime windowStart;

    @NotNull(message = "Window end is required")
    @Future(message = "Window end must be in the future")
    @Column(name = "window_end", nullable = false)
    private LocalDateTime windowEnd;

    @NotNull(message = "Mission status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MissionStatus status = MissionStatus.PLANNED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pad_id", nullable = false)
    @NotNull(message = "Pad is required")
    private Pad pad;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rocket_id", nullable = false)
    @NotNull(message = "Rocket is required")
    private Rocket rocket;

    @OneToMany(mappedBy = "mission", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MissionPayload> missionPayloads = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    @LastModifiedDate
    private LocalDateTime lastModifiedDate;

    @AssertTrue(message = "Window end must be after window start")
    public boolean isValidWindow() {
        if (windowStart == null || windowEnd == null) {
            return true; // Let @NotNull handle null validation
        }
        return windowEnd.isAfter(windowStart);
    }

    // Helper method to get total payload mass
    public Double getTotalPayloadMass() {
        return missionPayloads.stream()
                .map(mp -> mp.getSatellite().getMassKg())
                .reduce(0.0, Double::sum);
    }

    // Helper method to get primary orbit type (based on majority of satellites)
    public OrbitType getPrimaryOrbitType() {
        if (missionPayloads.isEmpty()) {
            return OrbitType.LEO; // Default
        }
        return missionPayloads.stream()
                .map(mp -> mp.getSatellite().getOrbitType())
                .findFirst()
                .orElse(OrbitType.LEO);
    }
}