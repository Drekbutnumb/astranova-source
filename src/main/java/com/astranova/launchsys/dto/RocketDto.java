package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.RocketStatus;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RocketDto {

    private Long id;

    @NotBlank(message = "Rocket name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotNull(message = "Max payload to LEO is required")
    @DecimalMin(value = "100", message = "Max payload to LEO must be at least 100 kg")
    @DecimalMax(value = "200000", message = "Max payload to LEO cannot exceed 200,000 kg")
    private Double maxPayloadLEO;

    @NotNull(message = "Max payload to SSO is required")
    @DecimalMin(value = "50", message = "Max payload to SSO must be at least 50 kg")
    @DecimalMax(value = "150000", message = "Max payload to SSO cannot exceed 150,000 kg")
    private Double maxPayloadSSO;

    @NotNull(message = "Fairing volume is required")
    @DecimalMin(value = "10", message = "Fairing volume must be at least 10 m³")
    @DecimalMax(value = "2000", message = "Fairing volume cannot exceed 2000 m³")
    private Double fairingVolumeM3;

    @NotNull(message = "Rocket status is required")
    private RocketStatus status;

    private Long homeSiteId;

    private String homeSiteName;

    private LocalDateTime createdDate;
    private LocalDateTime lastModifiedDate;
}