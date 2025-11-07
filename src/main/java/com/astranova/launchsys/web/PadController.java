package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.PadDto;
import com.astranova.launchsys.model.PadStatus;
import com.astranova.launchsys.service.PadService;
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
@RequestMapping("/api/pads")
@RequiredArgsConstructor
@Tag(name = "Launch Pads", description = "Launch pad management endpoints")
public class PadController {

    private final PadService padService;

    @GetMapping
    @Operation(summary = "Get all pads with pagination and filters")
    public ResponseEntity<?> getAllPads(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) Long siteId,
            @RequestParam(required = false) PadStatus status) {

        if (siteId != null) {
            return ResponseEntity.ok(padService.getPadsBySite(siteId, pageable));
        }

        if (status != null) {
            return ResponseEntity.ok(padService.getPadsByStatus(status));
        }

        return ResponseEntity.ok(padService.getAllPads(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get pad by ID")
    public ResponseEntity<PadDto> getPadById(@PathVariable Long id) {
        return ResponseEntity.ok(padService.getPadById(id));
    }

    @PostMapping
    @Operation(summary = "Create new pad")
    public ResponseEntity<PadDto> createPad(@Valid @RequestBody PadDto dto) {
        PadDto created = padService.createPad(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update pad")
    public ResponseEntity<PadDto> updatePad(
            @PathVariable Long id,
            @Valid @RequestBody PadDto dto) {
        PadDto updated = padService.updatePad(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete pad")
    public ResponseEntity<Void> deletePad(@PathVariable Long id) {
        padService.deletePad(id);
        return ResponseEntity.noContent().build();
    }
}