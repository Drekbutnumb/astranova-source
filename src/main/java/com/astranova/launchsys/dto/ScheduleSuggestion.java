package com.astranova.launchsys.dto;

import com.astranova.launchsys.model.OrbitType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record ScheduleSuggestion(
        boolean feasible,
        String message,

        LocalDateTime suggestedStart,
        LocalDateTime suggestedEnd,

        Long padId,
        String padCode,

        Long rocketId,
        String rocketName,

        OrbitType orbitType,
        double score,

        // Added for tests/metrics
        double totalPayloadMass,        // kg
        double utilizationPercentage,   // 0..100

        Map<String, Object> metrics,
        List<String> reasons,
        List<Alternative> alternatives
) {
    public static ScheduleSuggestion ok(
            LocalDateTime s, LocalDateTime e,
            Long padId, String padCode,
            Long rocketId, String rocketName,
            OrbitType orbit, double score,
            double totalPayloadMass, double utilizationPercentage,
            Map<String, Object> metrics,
            List<String> reasons,
            List<Alternative> alts
    ) {
        return new ScheduleSuggestion(true, null, s, e, padId, padCode, rocketId, rocketName,
                orbit, score, totalPayloadMass, utilizationPercentage, metrics, reasons, alts);
    }

    public static ScheduleSuggestion noFeasible(String msg) {
        return new ScheduleSuggestion(false, msg, null, null, null, null, null, null,
                null, 0.0, 0.0, 0.0, Map.of(), List.of(), List.of());
    }

    public ScheduleSuggestion withMessage(String msg) {
        return new ScheduleSuggestion(feasible, msg, suggestedStart, suggestedEnd, padId, padCode,
                rocketId, rocketName, orbitType, score, totalPayloadMass, utilizationPercentage,
                metrics, reasons, alternatives);
    }

    public record Alternative(LocalDateTime start, LocalDateTime end, double score) {}
}
