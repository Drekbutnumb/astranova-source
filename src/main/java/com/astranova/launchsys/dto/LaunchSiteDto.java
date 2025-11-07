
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
public class LaunchSiteDto {

    private Long id;

    @NotBlank(message = "Launch site name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Location is required")
    @Size(min = 2, max = 200, message = "Location must be between 2 and 200 characters")
    private String location;

    @Min(value = 0, message = "Pads count cannot be negative")
    @Max(value = 20, message = "Pads count cannot exceed 20")
    private Integer padsCount;

    private LocalDateTime createdDate;
    private LocalDateTime lastModifiedDate;
}