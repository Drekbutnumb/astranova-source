package com.astranova.launchsys.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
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
@Table(name = "satellites")
@Data
@EqualsAndHashCode(exclude = {"missionPayloads"})
@ToString(exclude = {"missionPayloads"})
@EntityListeners(AuditingEntityListener.class)
public class Satellite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Satellite name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(nullable = false)
    private String name;

    @NotBlank(message = "Customer is required")
    @Size(min = 2, max = 200, message = "Customer name must be between 2 and 200 characters")
    @Column(nullable = false)
    private String customer;

    @NotNull(message = "Mass is required")
    @DecimalMin(value = "1.0", message = "Satellite mass must be at least 1 kg")
    @DecimalMax(value = "50000.0", message = "Satellite mass cannot exceed 50,000 kg")
    @Column(name = "mass_kg", nullable = false)
    private Double massKg;

    // Primary, validated orbit field used by APIs/queries
    @NotNull(message = "Orbit type is required")
    @Enumerated(EnumType.STRING)
    @Column(name = "orbit_type", nullable = false)
    private OrbitType orbitType;

    // Relations (guard against recursion if an entity is ever returned)
    @JsonIgnore
    @OneToMany(mappedBy = "satellite", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MissionPayload> missionPayloads = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    @LastModifiedDate
    private LocalDateTime lastModifiedDate;

    // Business identity
    @Column(unique = true, nullable = false)
    private String code;          // setCode(...) or auto-generated if null

    // Optional dimensions
    private Double heightM;
    private Double widthM;
    private Double depthM;

    // Legacy/aux field preserved as requested (not validated)
    @Enumerated(EnumType.STRING)
    private OrbitType targetOrbit;

    /** Ensure 'code' is never null at insert (DB requires NOT NULL & UNIQUE). */
    @PrePersist
    protected void prePersist() {
        if (this.code == null || this.code.isBlank()) {
            // simple unique-ish code; adjust to your scheme if needed
            this.code = "SAT-" + Long.toHexString(System.nanoTime()).toUpperCase();
        }
    }
}
