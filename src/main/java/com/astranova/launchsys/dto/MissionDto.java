package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.MissionStatus;
import com.astranova.launchsys.model.OrbitType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MissionDto {

    private Long id;

    @NotBlank(message = "Mission code is required")
    @Pattern(regexp = "^[A-Z0-9\\-]+$", message = "Mission code must contain only uppercase letters, numbers, and hyphens")
    private String code;

    @NotNull(message = "Window start is required")
    @Future(message = "Window start must be in the future")
    private LocalDateTime windowStart;

    @NotNull(message = "Window end is required")
    @Future(message = "Window end must be in the future")
    private LocalDateTime windowEnd;

    @NotNull(message = "Mission status is required")
    private MissionStatus status;

    @NotNull(message = "Pad ID is required")
    private Long padId;

    private String padCode;

    @NotNull(message = "Rocket ID is required")
    private Long rocketId;

    private String rocketName;

    private Double totalPayloadMass;

    private OrbitType primaryOrbitType;

    @Builder.Default
    private List<MissionPayloadDto> payloads = new ArrayList<>();

    private LocalDateTime createdDate;
    private LocalDateTime lastModifiedDate;

    @AssertTrue(message = "Window end must be after window start")
    public boolean isValidWindow() {
        if (windowStart == null || windowEnd == null) {
            return true;
        }
        return windowEnd.isAfter(windowStart);
    }
}