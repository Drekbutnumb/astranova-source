package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.AttachPayloadsRequest;
import com.astranova.launchsys.dto.MissionDto;
import com.astranova.launchsys.model.MissionStatus;
import com.astranova.launchsys.service.MissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/missions")
@RequiredArgsConstructor
@Tag(name = "Missions", description = "Mission management endpoints")
public class MissionController {

    private final MissionService missionService;

    @GetMapping
    @Operation(summary = "Get missions with filters")
    public ResponseEntity<Page<MissionDto>> getMissions(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) MissionStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {

        if (status != null && from != null && to != null) {
            return ResponseEntity.ok(missionService.getMissionsByStatusAndWindow(status, from, to, pageable));
        }

        if (status != null) {
            return ResponseEntity.ok(missionService.getMissionsByStatus(status, pageable));
        }

        if (from != null && to != null) {
            return ResponseEntity.ok(missionService.getMissionsInWindow(from, to, pageable));
        }

        return ResponseEntity.ok(missionService.getAllMissions(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get mission by ID with payloads")
    public ResponseEntity<MissionDto> getMissionById(@PathVariable Long id) {
        return ResponseEntity.ok(missionService.getMissionById(id));
    }

    @PostMapping
    @Operation(summary = "Create new mission")
    public ResponseEntity<?> createMission(@Valid @RequestBody MissionDto dto) {
        try {
            MissionDto created = missionService.createMission(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (DataIntegrityViolationException e) {
            // Handle duplicate mission code or unique constraint violations
            Map<String, String> error = new HashMap<>();
            error.put("error", "Resource conflict");
            error.put("message", "Mission code already exists or resource conflict detected");
            error.put("details", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        } catch (IllegalArgumentException e) {
            // Handle business logic errors (e.g., pad/rocket unavailable)
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Server error");
            error.put("message", "An unexpected error occurred");
            error.put("details", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update mission")
    public ResponseEntity<?> updateMission(
            @PathVariable Long id,
            @Valid @RequestBody MissionDto dto) {
        try {
            MissionDto updated = missionService.updateMission(id, dto);
            return ResponseEntity.ok(updated);
        } catch (DataIntegrityViolationException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Resource conflict");
            error.put("message", "Mission code already exists or resource conflict detected");
            error.put("details", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Server error");
            error.put("message", "An unexpected error occurred");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update mission status")
    public ResponseEntity<?> updateMissionStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusUpdate) {
        String statusStr = statusUpdate.get("status");
        if (statusStr == null) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", "Status field is required");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            MissionStatus status = MissionStatus.valueOf(statusStr.toUpperCase());
            MissionDto updated = missionService.updateMissionStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping("/{id}/payloads")
    @Operation(summary = "Attach satellites to mission")
    public ResponseEntity<?> attachPayloads(
            @PathVariable Long id,
            @RequestBody AttachPayloadsRequest req) {

        List<Long> satelliteIds = req.getSatelliteIds();
        if (satelliteIds == null || satelliteIds.isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", "Satellite IDs are required");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            MissionDto updated = missionService.attachPayloads(id, satelliteIds);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Invalid request");
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete mission")
    public ResponseEntity<Void> deleteMission(@PathVariable Long id) {
        missionService.deleteMission(id);
        return ResponseEntity.noContent().build();
    }
}