package com.astranova.launchsys.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class KpisDto {
    private long scheduled;
    private long pending;
    private long conflicts;
    private long completed;
    private long delayed;
    private long padsActive;
    private long padsMaintenance;
    private long rocketsReady;
    private long rocketsIntegration;
    private long upcomingWindows;
}