package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.RocketDto;
import com.astranova.launchsys.model.RocketStatus;
import com.astranova.launchsys.service.RocketService;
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
@RequestMapping("/api/rockets")
@RequiredArgsConstructor
@Tag(name = "Rockets", description = "Rocket management endpoints")
public class RocketController {

    private final RocketService rocketService;

    @GetMapping
    @Operation(summary = "Get all rockets with pagination and filters")
    public ResponseEntity<?> getAllRockets(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) RocketStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long homeSiteId) {

        if (homeSiteId != null) {
            return ResponseEntity.ok(rocketService.getRocketsByHomeSite(homeSiteId));
        }

        if (status != null) {
            return ResponseEntity.ok(rocketService.getRocketsByStatus(status, pageable));
        }

        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(rocketService.searchRockets(search, pageable));
        }

        return ResponseEntity.ok(rocketService.getAllRockets(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get rocket by ID")
    public ResponseEntity<RocketDto> getRocketById(@PathVariable Long id) {
        return ResponseEntity.ok(rocketService.getRocketById(id));
    }

    @PostMapping
    @Operation(summary = "Create new rocket")
    public ResponseEntity<RocketDto> createRocket(@Valid @RequestBody RocketDto dto) {
        RocketDto created = rocketService.createRocket(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update rocket")
    public ResponseEntity<RocketDto> updateRocket(
            @PathVariable Long id,
            @Valid @RequestBody RocketDto dto) {
        RocketDto updated = rocketService.updateRocket(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete rocket")
    public ResponseEntity<Void> deleteRocket(@PathVariable Long id) {
        rocketService.deleteRocket(id);
        return ResponseEntity.noContent().build();
    }
}