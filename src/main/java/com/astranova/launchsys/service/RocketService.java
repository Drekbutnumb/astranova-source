package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.RocketDto;
import com.astranova.launchsys.model.LaunchSite;
import com.astranova.launchsys.model.Rocket;
import com.astranova.launchsys.model.RocketStatus;
import com.astranova.launchsys.repository.LaunchSiteRepository;
import com.astranova.launchsys.repository.RocketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RocketService {

    private final RocketRepository rocketRepository;
    private final LaunchSiteRepository launchSiteRepository;

    @Transactional(readOnly = true)
    public Page<RocketDto> getAllRockets(Pageable pageable) {
        return rocketRepository.findAll(pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<RocketDto> getRocketsByStatus(RocketStatus status, Pageable pageable) {
        return rocketRepository.findByStatus(status, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<RocketDto> searchRockets(String search, Pageable pageable) {
        return rocketRepository.searchByName(search, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public RocketDto getRocketById(Long id) {
        Rocket rocket = rocketRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Rocket not found with id: " + id));
        return toDto(rocket);
    }

    @Transactional(readOnly = true)
    public List<RocketDto> getRocketsByHomeSite(Long siteId) {
        return rocketRepository.findByHomeSiteId(siteId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public RocketDto createRocket(RocketDto dto) {
        if (rocketRepository.findByName(dto.getName()).isPresent()) {
            throw new IllegalArgumentException("Rocket already exists with name: " + dto.getName());
        }

        Rocket rocket = new Rocket();
        rocket.setName(dto.getName());
        rocket.setMaxPayloadLEO(dto.getMaxPayloadLEO());
        rocket.setMaxPayloadSSO(dto.getMaxPayloadSSO());
        rocket.setFairingVolumeM3(dto.getFairingVolumeM3());
        rocket.setStatus(dto.getStatus() != null ? dto.getStatus() : RocketStatus.INTEGRATION);

        if (dto.getHomeSiteId() != null) {
            LaunchSite site = launchSiteRepository.findById(dto.getHomeSiteId())
                    .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + dto.getHomeSiteId()));
            rocket.setHomeSite(site);
        }

        rocket = rocketRepository.save(rocket);
        return toDto(rocket);
    }

    public RocketDto updateRocket(Long id, RocketDto dto) {
        Rocket rocket = rocketRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Rocket not found with id: " + id));

        // Check if name is being changed and if new name is unique
        if (!rocket.getName().equals(dto.getName()) &&
                rocketRepository.findByName(dto.getName()).isPresent()) {
            throw new IllegalArgumentException("Rocket already exists with name: " + dto.getName());
        }

        rocket.setName(dto.getName());
        rocket.setMaxPayloadLEO(dto.getMaxPayloadLEO());
        rocket.setMaxPayloadSSO(dto.getMaxPayloadSSO());
        rocket.setFairingVolumeM3(dto.getFairingVolumeM3());
        rocket.setStatus(dto.getStatus());

        if (dto.getHomeSiteId() != null) {
            LaunchSite site = launchSiteRepository.findById(dto.getHomeSiteId())
                    .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + dto.getHomeSiteId()));
            rocket.setHomeSite(site);
        } else {
            rocket.setHomeSite(null);
        }

        rocket = rocketRepository.save(rocket);
        return toDto(rocket);
    }

    public void deleteRocket(Long id) {
        if (!rocketRepository.existsById(id)) {
            throw new EntityNotFoundException("Rocket not found with id: " + id);
        }
        rocketRepository.deleteById(id);
    }

    private RocketDto toDto(Rocket rocket) {
        return RocketDto.builder()
                .id(rocket.getId())
                .name(rocket.getName())
                .maxPayloadLEO(rocket.getMaxPayloadLEO())
                .maxPayloadSSO(rocket.getMaxPayloadSSO())
                .fairingVolumeM3(rocket.getFairingVolumeM3())
                .status(rocket.getStatus())
                .homeSiteId(rocket.getHomeSite() != null ? rocket.getHomeSite().getId() : null)
                .homeSiteName(rocket.getHomeSite() != null ? rocket.getHomeSite().getName() : null)
                .createdDate(rocket.getCreatedDate())
                .lastModifiedDate(rocket.getLastModifiedDate())
                .build();
    }
}