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
@Table(name = "launch_sites")
@Data
@EqualsAndHashCode(exclude = {"pads", "rockets"})
@ToString(exclude = {"pads", "rockets"})
@EntityListeners(AuditingEntityListener.class)
public class LaunchSite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Launch site name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    @Column(nullable = false, unique = true)
    private String name;

    @NotBlank(message = "Location is required")
    @Size(min = 2, max = 200, message = "Location must be between 2 and 200 characters")
    @Column(nullable = false)
    private String location;

    @Min(value = 0, message = "Pads count cannot be negative")
    @Max(value = 20, message = "Pads count cannot exceed 20")
    private Integer padsCount = 0;

    @OneToMany(mappedBy = "launchSite", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Pad> pads = new ArrayList<>();

    @OneToMany(mappedBy = "homeSite", fetch = FetchType.LAZY)
    private List<Rocket> rockets = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    @LastModifiedDate
    private LocalDateTime lastModifiedDate;
    // inside LaunchSite
    private String code;     // for setCode(...)
    private String country;  // already mentioned before
    // ← for setCountry(...)

}