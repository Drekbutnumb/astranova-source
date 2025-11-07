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
@Table(name = "pads", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"code", "launch_site_id"})
})
@Data
@EqualsAndHashCode(exclude = {"missions"})
@ToString(exclude = {"missions", "launchSite"})
@EntityListeners(AuditingEntityListener.class)
public class Pad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Pad code is required")
    @Pattern(regexp = "^PAD-[A-Z0-9]+$", message = "Pad code must follow pattern PAD-[A-Z0-9]+")
    @Column(nullable = false)
    private String code;

    @NotNull(message = "Pad status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PadStatus status = PadStatus.ACTIVE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "launch_site_id", nullable = false)
    @NotNull(message = "Launch site is required")
    private LaunchSite launchSite;

    @OneToMany(mappedBy = "pad", fetch = FetchType.LAZY)
    private List<Mission> missions = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdDate;

    @LastModifiedDate
    private LocalDateTime lastModifiedDate;
}