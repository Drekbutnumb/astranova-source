package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.LaunchSiteDto;
import com.astranova.launchsys.service.LaunchSiteService;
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

@RestController
@RequestMapping("/api/launch-sites")
@RequiredArgsConstructor
@Tag(name = "Launch Sites", description = "Launch site management endpoints")
public class LaunchSiteController {

    private final LaunchSiteService launchSiteService;

    @GetMapping
    @Operation(summary = "Get all launch sites with pagination")
    public ResponseEntity<Page<LaunchSiteDto>> getAllLaunchSites(
            @PageableDefault(size = 20) Pageable pageable,
            @RequestParam(required = false) String search) {

        Page<LaunchSiteDto> sites = search != null && !search.isBlank()
                ? launchSiteService.searchLaunchSites(search, pageable)
                : launchSiteService.getAllLaunchSites(pageable);

        return ResponseEntity.ok(sites);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get launch site by ID")
    public ResponseEntity<LaunchSiteDto> getLaunchSiteById(@PathVariable Long id) {
        return ResponseEntity.ok(launchSiteService.getLaunchSiteById(id));
    }

    @PostMapping
    @Operation(summary = "Create new launch site")
    public ResponseEntity<LaunchSiteDto> createLaunchSite(@Valid @RequestBody LaunchSiteDto dto) {
        LaunchSiteDto created = launchSiteService.createLaunchSite(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update launch site")
    public ResponseEntity<LaunchSiteDto> updateLaunchSite(
            @PathVariable Long id,
            @Valid @RequestBody LaunchSiteDto dto) {
        LaunchSiteDto updated = launchSiteService.updateLaunchSite(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete launch site")
    public ResponseEntity<Void> deleteLaunchSite(@PathVariable Long id) {
        launchSiteService.deleteLaunchSite(id);
        return ResponseEntity.noContent().build();
    }
}