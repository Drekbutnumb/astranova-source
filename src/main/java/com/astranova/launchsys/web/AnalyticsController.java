package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.KpisDto;
import com.astranova.launchsys.dto.MonthLaunchesDto;
import com.astranova.launchsys.dto.NamedValueDto;
import com.astranova.launchsys.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/kpis")
    public KpisDto getKpis() {
        return analyticsService.getKpis();
    }

    @GetMapping("/utilization")
    public List<NamedValueDto> getUtilization() {
        return analyticsService.getUtilization();
    }

    @GetMapping("/launch-cadence")
    public List<MonthLaunchesDto> getLaunchCadence() {
        return analyticsService.getLaunchCadence();
    }

    @GetMapping("/status-distribution")
    public List<NamedValueDto> getStatusDistribution() {
        return analyticsService.getStatusDistribution();
    }
}