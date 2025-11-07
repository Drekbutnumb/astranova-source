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
@Table(name = "rockets")
@Data
@EqualsAndHashCode(exclude = {"missions"})
@ToString(exclude = {"missions", "homeSite"})
@EntityListeners(AuditingEntityListener.class)
public class Rocket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Rocket name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(nullable = false, unique = true)
    private String name;

    @NotNull(message = "Max payload to LEO is required")
    @DecimalMin(value = "100", message = "Max payload to LEO must be at least 100 kg")
    @DecimalMax(value = "200000", message = "Max payload to LEO cannot exceed 200,000 kg")
    @Column(name = "max_payload_leo", nullable = false)
    private Double maxPayloadLEO;

    @NotNull(message = "Max payload to SSO is required")
    @DecimalMin(value = "50", message = "Max payload to SSO must be at least 50 kg")
    @DecimalMax(value = "150000", message = "Max payload to SSO cannot exceed 150,000 kg")
    @Column(name = "max_payload_sso", nullable = false)
    private Double maxPayloadSSO;

    @NotNull(message = "Fairing volume is required")
    @DecimalMin(value = "10", message = "Fairing volume must be at least 10 m³")
    @DecimalMax(value = "2000", message = "Fairing volume cannot exceed 2000 m³")
    @Column(name = "fairing_volume_m3", nullable = false)
    private Double fairingVolumeM3;

    @NotNull(message = "Rocket status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RocketStatus status = RocketStatus.INTEGRATION;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_site_id")
    private LaunchSite homeSite;

    @OneToMany(mappedBy = "rocket", fetch = FetchType.LAZY)
    private List<Mission> missions = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    @LastModifiedDate
    private LocalDateTime lastModifiedDate;
    private Double fairingHeightM;   // for setFairingHeightM(...)
    private Double fairingDiameterM; // for setFairingDiameterM(...)

    // Helper method to get capacity for specific orbit
    public Double getCapacityForOrbit(OrbitType orbitType) {
        switch (orbitType) {
            case LEO:
                return maxPayloadLEO;
            case SSO:
                return maxPayloadSSO;
            case GTO:
                return maxPayloadLEO * 0.4; // Approximate ratio
            case MEO:
                return maxPayloadLEO * 0.6; // Approximate ratio
            case GEO:
                return maxPayloadLEO * 0.25; // Approximate ratio
            default:
                return maxPayloadLEO;
        }
    }
}