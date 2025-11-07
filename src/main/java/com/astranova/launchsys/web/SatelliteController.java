package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.SatelliteDto;
import com.astranova.launchsys.model.OrbitType;
import com.astranova.launchsys.service.SatelliteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/satellites")
@RequiredArgsConstructor
@Tag(name = "Satellites", description = "Satellite management endpoints")
public class SatelliteController {

    private final SatelliteService satelliteService;

    @GetMapping
    @Operation(summary = "Get all satellites with pagination and filters")
    public ResponseEntity<?> getAllSatellites(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) OrbitType orbitType,
            @RequestParam(required = false) String customer,
            @RequestParam(required = false) Boolean available) {

        if (available != null && available) {
            return ResponseEntity.ok(satelliteService.getAvailableSatellites());
        }

        if (orbitType != null) {
            return ResponseEntity.ok(satelliteService.getSatellitesByOrbitType(orbitType));
        }

        if (customer != null && !customer.isBlank()) {
            return ResponseEntity.ok(satelliteService.getSatellitesByCustomer(customer));
        }

        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(satelliteService.searchSatellites(search, pageable));
        }

        return ResponseEntity.ok(satelliteService.getAllSatellites(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get satellite by ID")
    public ResponseEntity<SatelliteDto> getSatelliteById(@PathVariable Long id) {
        return ResponseEntity.ok(satelliteService.getSatelliteById(id));
    }

    @PostMapping
    @Operation(summary = "Create new satellite")
    public ResponseEntity<SatelliteDto> createSatellite(@Valid @RequestBody SatelliteDto dto) {
        SatelliteDto created = satelliteService.createSatellite(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update satellite")
    public ResponseEntity<SatelliteDto> updateSatellite(
            @PathVariable Long id,
            @Valid @RequestBody SatelliteDto dto) {
        SatelliteDto updated = satelliteService.updateSatellite(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete satellite")
    public ResponseEntity<Void> deleteSatellite(@PathVariable Long id) {
        satelliteService.deleteSatellite(id);
        return ResponseEntity.noContent().build();
    }
}