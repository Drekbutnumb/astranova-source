package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.Mission;
import com.astranova.launchsys.model.MissionStatus;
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
public interface MissionRepository extends JpaRepository<Mission, Long> {

    Optional<Mission> findByCode(String code);

    boolean existsByCode(String code);

    List<Mission> findByStatus(MissionStatus status);

    Page<Mission> findByStatus(MissionStatus status, Pageable pageable);

    @Query("SELECT m FROM Mission m WHERE m.windowStart >= :from AND m.windowEnd <= :to")
    List<Mission> findMissionsInWindow(@Param("from") LocalDateTime from,
                                       @Param("to") LocalDateTime to);

    @Query("SELECT m FROM Mission m WHERE m.windowStart >= :from AND m.windowEnd <= :to")
    Page<Mission> findMissionsInWindow(@Param("from") LocalDateTime from,
                                       @Param("to") LocalDateTime to,
                                       Pageable pageable);

    @Query("SELECT m FROM Mission m WHERE m.status = :status " +
            "AND m.windowStart >= :from AND m.windowEnd <= :to")
    Page<Mission> findByStatusAndWindow(@Param("status") MissionStatus status,
                                        @Param("from") LocalDateTime from,
                                        @Param("to") LocalDateTime to,
                                        Pageable pageable);

    @Query("SELECT m FROM Mission m LEFT JOIN FETCH m.missionPayloads mp " +
            "LEFT JOIN FETCH mp.satellite WHERE m.id = :id")
    Optional<Mission> findByIdWithPayloads(@Param("id") Long id);

    @Query("SELECT m FROM Mission m WHERE m.pad.id = :padId " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart " +
            "AND (:excludeMissionId IS NULL OR m.id != :excludeMissionId)")
    List<Mission> findOverlappingMissionsForPad(@Param("padId") Long padId,
                                                @Param("windowStart") LocalDateTime windowStart,
                                                @Param("windowEnd") LocalDateTime windowEnd,
                                                @Param("excludeMissionId") Long excludeMissionId);

    @Query("SELECT m FROM Mission m WHERE m.rocket.id = :rocketId " +
            "AND m.windowStart < :windowEnd AND m.windowEnd > :windowStart " +
            "AND (:excludeMissionId IS NULL OR m.id != :excludeMissionId)")
    List<Mission> findOverlappingMissionsForRocket(@Param("rocketId") Long rocketId,
                                                   @Param("windowStart") LocalDateTime windowStart,
                                                   @Param("windowEnd") LocalDateTime windowEnd,
                                                   @Param("excludeMissionId") Long excludeMissionId);

    @Query("SELECT COUNT(m) FROM Mission m WHERE m.pad.id = :padId " +
            "AND m.windowStart BETWEEN :rangeStart AND :rangeEnd")
    Long countMissionsForPadInRange(@Param("padId") Long padId,
                                    @Param("rangeStart") LocalDateTime rangeStart,
                                    @Param("rangeEnd") LocalDateTime rangeEnd);


    @Query("SELECT m FROM Mission m LEFT JOIN FETCH m.pad LEFT JOIN FETCH m.rocket")
    List<Mission> findAllWithPadAndRocket();

    long countByStatus(MissionStatus status);

    @Query("SELECT COUNT(m) FROM Mission m WHERE m.windowStart > CURRENT_TIMESTAMP " +
            "AND (m.status = 'SCHEDULED' OR m.status = 'READY')")
    long countUpcoming();
}