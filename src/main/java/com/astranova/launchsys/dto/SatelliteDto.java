package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.OrbitType;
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
public class SatelliteDto {

    private Long id;

    @NotBlank(message = "Satellite name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Customer is required")
    @Size(min = 2, max = 200, message = "Customer name must be between 2 and 200 characters")
    private String customer;

    @NotNull(message = "Mass is required")
    @DecimalMin(value = "1.0", message = "Satellite mass must be at least 1 kg")
    @DecimalMax(value = "50000.0", message = "Satellite mass cannot exceed 50,000 kg")
    private Double massKg;

    @NotNull(message = "Orbit type is required")
    private OrbitType orbitType;

    private LocalDateTime createdDate;
    private LocalDateTime lastModifiedDate;
}