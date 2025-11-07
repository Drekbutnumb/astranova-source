package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.Pad;
import com.astranova.launchsys.model.PadStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PadRepository extends JpaRepository<Pad, Long> {

    List<Pad> findByLaunchSiteId(Long launchSiteId);
    Optional<Pad> findByCode(String code);

    List<Pad> findByStatus(PadStatus status);

    Page<Pad> findByLaunchSiteId(Long launchSiteId, Pageable pageable);

    @Query("SELECT p FROM Pad p WHERE p.launchSite.id = :siteId AND p.code = :code")
    Optional<Pad> findByLaunchSiteIdAndCode(@Param("siteId") Long siteId, @Param("code") String code);

    @Query("SELECT p FROM Pad p WHERE p.status = :status")
    Page<Pad> findByStatus(@Param("status") PadStatus status, Pageable pageable);

    @Query("SELECT COUNT(m) FROM Mission m WHERE m.pad.id = :padId " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart " +
            "AND (:excludeMissionId IS NULL OR m.id != :excludeMissionId)")
    Long countOverlappingMissions(@Param("padId") Long padId,
                                  @Param("windowStart") LocalDateTime windowStart,
                                  @Param("windowEnd") LocalDateTime windowEnd,
                                  @Param("excludeMissionId") Long excludeMissionId);

    @Query("SELECT p FROM Pad p WHERE p.status = 'ACTIVE' " +
            "AND NOT EXISTS (SELECT m FROM Mission m WHERE m.pad = p " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart)")
    List<Pad> findAvailablePadsForWindow(@Param("windowStart") LocalDateTime windowStart,
                                         @Param("windowEnd") LocalDateTime windowEnd);


    long countByStatus(PadStatus status);
}