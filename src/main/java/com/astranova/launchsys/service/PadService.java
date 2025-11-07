// ========== PadService.java ==========
package com.astranova.launchsys.service;

import com.astranova.launchsys.dto.PadDto;
import com.astranova.launchsys.model.LaunchSite;
import com.astranova.launchsys.model.Pad;
import com.astranova.launchsys.model.PadStatus;
import com.astranova.launchsys.repository.LaunchSiteRepository;
import com.astranova.launchsys.repository.PadRepository;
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
public class PadService {

    private final PadRepository padRepository;
    private final LaunchSiteRepository launchSiteRepository;

    @Transactional(readOnly = true)
    public Page<PadDto> getAllPads(Pageable pageable) {
        return padRepository.findAll(pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public Page<PadDto> getPadsBySite(Long siteId, Pageable pageable) {
        return padRepository.findByLaunchSiteId(siteId, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public List<PadDto> getPadsByStatus(PadStatus status) {
        return padRepository.findByStatus(status).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PadDto getPadById(Long id) {
        Pad pad = padRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pad not found with id: " + id));
        return toDto(pad);
    }

    public PadDto createPad(PadDto dto) {
        LaunchSite site = launchSiteRepository.findById(dto.getLaunchSiteId())
                .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + dto.getLaunchSiteId()));

        // Check for duplicate code at the same site
        if (padRepository.findByLaunchSiteIdAndCode(dto.getLaunchSiteId(), dto.getCode()).isPresent()) {
            throw new IllegalArgumentException("Pad already exists with code " + dto.getCode() + " at this launch site");
        }

        Pad pad = new Pad();
        pad.setCode(dto.getCode());
        pad.setStatus(dto.getStatus() != null ? dto.getStatus() : PadStatus.ACTIVE);
        pad.setLaunchSite(site);

        pad = padRepository.save(pad);

        // Update pads count on the launch site
        site.setPadsCount(site.getPads().size());
        launchSiteRepository.save(site);

        return toDto(pad);
    }

    public PadDto updatePad(Long id, PadDto dto) {
        Pad pad = padRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pad not found with id: " + id));

        // If changing launch site, verify the new site exists
        if (dto.getLaunchSiteId() != null && !dto.getLaunchSiteId().equals(pad.getLaunchSite().getId())) {
            LaunchSite newSite = launchSiteRepository.findById(dto.getLaunchSiteId())
                    .orElseThrow(() -> new EntityNotFoundException("Launch site not found with id: " + dto.getLaunchSiteId()));
            pad.setLaunchSite(newSite);
        }

        pad.setCode(dto.getCode());
        pad.setStatus(dto.getStatus());

        pad = padRepository.save(pad);
        return toDto(pad);
    }

    public void deletePad(Long id) {
        if (!padRepository.existsById(id)) {
            throw new EntityNotFoundException("Pad not found with id: " + id);
        }
        padRepository.deleteById(id);
    }

    private PadDto toDto(Pad pad) {
        return PadDto.builder()
                .id(pad.getId())
                .code(pad.getCode())
                .status(pad.getStatus())
                .launchSiteId(pad.getLaunchSite() != null ? pad.getLaunchSite().getId() : null)
                .launchSiteName(pad.getLaunchSite() != null ? pad.getLaunchSite().getName() : null)
                .createdDate(pad.getCreatedDate())
                .lastModifiedDate(pad.getLastModifiedDate())
                .build();
    }
}