package com.astranova.launchsys.dto;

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
public class MissionPayloadDto {

    private Long id;

    @NotNull(message = "Mission ID is required")
    private Long missionId;

    private String missionCode;

    @NotNull(message = "Satellite ID is required")
    private Long satelliteId;

    private String satelliteName;

    private Double satelliteMassKg;

    @Size(max = 500, message = "Slot notes cannot exceed 500 characters")
    private String slotNotes;

    private LocalDateTime createdDate;
}
