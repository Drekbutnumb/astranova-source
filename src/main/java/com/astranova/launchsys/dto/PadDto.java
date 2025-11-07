package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.PadStatus;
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
public class PadDto {

    private Long id;

    @NotBlank(message = "Pad code is required")
    @Pattern(regexp = "^PAD-[A-Z0-9]+$", message = "Pad code must follow pattern PAD-[A-Z0-9]+")
    private String code;

    @NotNull(message = "Pad status is required")
    private PadStatus status;

    @NotNull(message = "Launch site ID is required")
    private Long launchSiteId;

    private String launchSiteName;

    private LocalDateTime createdDate;
    private LocalDateTime lastModifiedDate;
}