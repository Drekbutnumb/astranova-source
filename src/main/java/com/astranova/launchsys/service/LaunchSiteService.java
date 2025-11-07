package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.LaunchSiteDto;
import com.astranova.launchsys.model.LaunchSite;
import com.astranova.launchsys.repository.LaunchSiteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityNotFoundException;

@Service
@RequiredArgsConstructor
@Transactional
public class LaunchSiteService {

    private final LaunchSiteRepository launchSiteRepository;

    @Transactional(readOnly = true)
    public Page<LaunchSiteDto> getAllLaunchSites(Pageable pageable) {
        return launchSiteRepository.findAll(pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<LaunchSiteDto> searchLaunchSites(String search, Pageable pageable) {
        return launchSiteRepository.searchByNameOrLocation(search, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public LaunchSiteDto getLaunchSiteById(Long id) {
        LaunchSite site = launchSiteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + id));
        return toDto(site);
    }

    public LaunchSiteDto createLaunchSite(LaunchSiteDto dto) {
        if (launchSiteRepository.existsByName(dto.getName())) {
            throw new IllegalArgumentException("Launch site already exists with name: " + dto.getName());
        }

        LaunchSite site = new LaunchSite();
        site.setName(dto.getName());
        site.setLocation(dto.getLocation());
        site.setPadsCount(dto.getPadsCount() != null ? dto.getPadsCount() : 0);

        site = launchSiteRepository.save(site);
        return toDto(site);
    }

    public LaunchSiteDto updateLaunchSite(Long id, LaunchSiteDto dto) {
        LaunchSite site = launchSiteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + id));

        // Check if name is being changed and if new name is unique
        if (!site.getName().equals(dto.getName()) && launchSiteRepository.existsByName(dto.getName())) {
            throw new IllegalArgumentException("Launch site already exists with name: " + dto.getName());
        }

        site.setName(dto.getName());
        site.setLocation(dto.getLocation());
        site.setPadsCount(dto.getPadsCount());

        site = launchSiteRepository.save(site);
        return toDto(site);
    }

    public void deleteLaunchSite(Long id) {
        if (!launchSiteRepository.existsById(id)) {
            throw new EntityNotFoundException("Launch site not found with id: " + id);
        }
        launchSiteRepository.deleteById(id);
    }

    private LaunchSiteDto toDto(LaunchSite site) {
        return LaunchSiteDto.builder()
                .id(site.getId())
                .name(site.getName())
                .location(site.getLocation())
                .padsCount(site.getPadsCount())
                .createdDate(site.getCreatedDate())
                .lastModifiedDate(site.getLastModifiedDate())
                .build();
    }
}