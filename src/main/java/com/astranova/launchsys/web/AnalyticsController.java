package com.astranova.launchsys.web;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics", description = "Dashboard analytics & KPIs")
public class AnalyticsController {

    @GetMapping("/kpis")
    @Operation(summary = "Get high-level KPI metrics")
    public ResponseEntity<Map<String, Object>> getKpis() {
        // TODO plug real repo/service here
        return ResponseEntity.ok(Map.of(
                "missionsTotal", 0,
                "missionsPlanned", 0,
                "missionsCompleted", 0,
                "padsActive", 0,
                "rocketsReady", 0
        ));
    }

    @GetMapping("/status-distribution")
    @Operation(summary = "Get mission status distribution")
    public ResponseEntity<List<Map<String, Object>>> getStatusDistribution() {
        // e.g., [{status:"PLANNED", count:10}, ...]
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/utilization")
    @Operation(summary = "Get rocket/pad utilization metrics")
    public ResponseEntity<List<Map<String, Object>>> getUtilization() {
        // e.g., [{pad:"LC-39A", utilization:0.42}, ...]
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/launch-cadence")
    @Operation(summary = "Get launch cadence time series")
    public ResponseEntity<List<Map<String, Object>>> getLaunchCadence(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate
    ) {
        // e.g., [{month:"2025-10", launches:3}, ...]
        return ResponseEntity.ok(List.of());
    }
}
