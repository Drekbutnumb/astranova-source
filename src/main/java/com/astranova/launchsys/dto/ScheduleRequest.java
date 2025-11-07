package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.OrbitType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public class ScheduleRequest {
    @NotNull @Future private LocalDateTime startRange;
    @NotNull @Future private LocalDateTime endRange;
    @NotNull private OrbitType orbitType;

    @NotNull private Long preferredRocketId;
    @NotNull private Long preferredPadId;

    private List<Long> satelliteIds;
    private Integer minBufferHours = 12;
    private Integer maxAttempts = 10;

    // getters/setters
    public LocalDateTime getStartRange() { return startRange; }
    public void setStartRange(LocalDateTime startRange) { this.startRange = startRange; }
    public LocalDateTime getEndRange() { return endRange; }
    public void setEndRange(LocalDateTime endRange) { this.endRange = endRange; }
    public OrbitType getOrbitType() { return orbitType; }
    public void setOrbitType(OrbitType orbitType) { this.orbitType = orbitType; }
    public Long getPreferredRocketId() { return preferredRocketId; }
    public void setPreferredRocketId(Long preferredRocketId) { this.preferredRocketId = preferredRocketId; }
    public Long getPreferredPadId() { return preferredPadId; }
    public void setPreferredPadId(Long preferredPadId) { this.preferredPadId = preferredPadId; }
    public List<Long> getSatelliteIds() { return satelliteIds; }
    public void setSatelliteIds(List<Long> satelliteIds) { this.satelliteIds = satelliteIds; }
    public Integer getMinBufferHours() { return minBufferHours; }
    public void setMinBufferHours(Integer minBufferHours) { this.minBufferHours = minBufferHours; }
    public Integer getMaxAttempts() { return maxAttempts; }
    public void setMaxAttempts(Integer maxAttempts) { this.maxAttempts = maxAttempts; }
}
