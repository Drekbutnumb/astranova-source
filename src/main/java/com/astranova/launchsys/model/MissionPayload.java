package com.astranova.launchsys.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "mission_payloads", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"mission_id", "satellite_id"})
})
@Data
@EqualsAndHashCode(exclude = {"mission", "satellite"})
@ToString(exclude = {"mission", "satellite"})
@EntityListeners(AuditingEntityListener.class)
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MissionPayload {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relations (lazy) — ignored in JSON to avoid recursion/serialization 500s
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "satellite_id", nullable = false)
    private Satellite satellite;

    // Requested by API: payload mass with sensible bounds
    @NotNull(message = "Payload mass is required")
    @DecimalMin(value = "0.1", message = "Payload mass must be at least 0.1 kg")
    @DecimalMax(value = "50000.0", message = "Payload mass cannot exceed 50,000 kg")
    @Column(name = "mass_kg", nullable = false)
    private Double massKg;

    // Keep your original field/column, but expose it as "notes" in JSON
    @Size(max = 500, message = "Slot notes cannot exceed 500 characters")
    @Column(name = "slot_notes", columnDefinition = "TEXT")
    private String slotNotes;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    // JSON alias so clients send/receive { "notes": "..." } while DB stays slot_notes
    @JsonProperty("notes")
    public String getNotes() {
        return slotNotes;
    }

    @JsonProperty("notes")
    public void setNotes(String notes) {
        this.slotNotes = notes;
    }
}
