package com.astranova.launchsys.repository;

import com.astranova.launchsys.model.LaunchSite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LaunchSiteRepository extends JpaRepository<LaunchSite, Long> {

    Optional<LaunchSite> findByName(String name);
    Optional<LaunchSite> findByCode(String code);

    boolean existsByName(String name);

    @Query("SELECT ls FROM LaunchSite ls WHERE LOWER(ls.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(ls.location) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<LaunchSite> searchByNameOrLocation(@Param("search") String search, Pageable pageable);

    @Query("SELECT ls FROM LaunchSite ls LEFT JOIN FETCH ls.pads WHERE ls.id = :id")
    Optional<LaunchSite> findByIdWithPads(@Param("id") Long id);



}