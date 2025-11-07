
SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE DATABASE IF NOT EXISTS launch_sys
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE launch_sys;

-- 2) Tables

-- 2.1 launch_sites
CREATE TABLE IF NOT EXISTS launch_sites (
                                            id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                            name VARCHAR(255) NOT NULL,
                                            location VARCHAR(255) NULL,
                                            pads_count INT DEFAULT 0,
                                            created_date DATETIME NULL,
                                            last_modified_date DATETIME NULL,
                                            UNIQUE KEY uk_launch_sites_name (name)
) ENGINE=InnoDB;

-- 2.2 pads
CREATE TABLE IF NOT EXISTS pads (
                                    id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                    code VARCHAR(64) NOT NULL,
                                    status ENUM('ACTIVE','MAINTENANCE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
                                    launch_site_id BIGINT NOT NULL,
                                    created_date DATETIME NULL,
                                    last_modified_date DATETIME NULL,
                                    UNIQUE KEY uk_pads_code (code),
                                    KEY idx_pads_site (launch_site_id),
                                    CONSTRAINT fk_pads_site FOREIGN KEY (launch_site_id) REFERENCES launch_sites(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.3 rockets
CREATE TABLE IF NOT EXISTS rockets (
                                       id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                       name VARCHAR(255) NOT NULL,
                                       max_payload_leo DOUBLE NULL,
                                       max_payload_sso DOUBLE NULL,
                                       fairing_volume_m3 DOUBLE NULL,
                                       status ENUM('READY','INTEGRATION','MAINTENANCE','RETIRED') NOT NULL DEFAULT 'READY',
                                       home_site_id BIGINT NULL,
                                       created_date DATETIME NULL,
                                       last_modified_date DATETIME NULL,
                                       UNIQUE KEY uk_rockets_name (name),
                                       KEY idx_rockets_home_site (home_site_id),
                                       CONSTRAINT fk_rockets_home_site FOREIGN KEY (home_site_id) REFERENCES launch_sites(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.4 satellites
CREATE TABLE IF NOT EXISTS satellites (
                                          id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                          code VARCHAR(64) NOT NULL,
                                          name VARCHAR(255) NOT NULL,
                                          customer VARCHAR(255) NULL,
                                          mass_kg DOUBLE NULL,
                                          orbit_type ENUM('LEO','SSO','MEO','GEO') NOT NULL,
                                          created_date DATETIME NULL,
                                          last_modified_date DATETIME NULL,
                                          UNIQUE KEY uk_sat_code (code),
                                          KEY idx_sat_orbit (orbit_type)
) ENGINE=InnoDB;

-- 2.5 missions
CREATE TABLE IF NOT EXISTS missions (
                                        id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                        code VARCHAR(128) NOT NULL,
                                        window_start DATETIME NOT NULL,
                                        window_end DATETIME NOT NULL,
                                        status ENUM('PLANNED','SCHEDULED','SUCCESS','FAILED','SCRUBBED') NOT NULL DEFAULT 'PLANNED',
                                        pad_id BIGINT NOT NULL,
                                        rocket_id BIGINT NOT NULL,
                                        created_date DATETIME NULL,
                                        last_modified_date DATETIME NULL,
                                        UNIQUE KEY uk_mission_code (code),
                                        KEY idx_mission_window (window_start, window_end),
                                        KEY idx_mission_pad (pad_id),
                                        KEY idx_mission_rocket (rocket_id),
                                        CONSTRAINT fk_mission_pad FOREIGN KEY (pad_id) REFERENCES pads(id) ON DELETE RESTRICT ON UPDATE CASCADE,
                                        CONSTRAINT fk_mission_rocket FOREIGN KEY (rocket_id) REFERENCES rockets(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.6 mission_payloads
CREATE TABLE IF NOT EXISTS mission_payloads (
                                                id BIGINT PRIMARY KEY AUTO_INCREMENT,
                                                mission_id BIGINT NOT NULL,
                                                satellite_id BIGINT NOT NULL,
                                                slot_notes VARCHAR(255) NULL,
                                                created_date DATETIME NULL,
                                                UNIQUE KEY uk_mission_satellite (mission_id, satellite_id),
                                                KEY idx_payload_satellite (satellite_id),
                                                CONSTRAINT fk_payload_mission FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE ON UPDATE CASCADE,
                                                CONSTRAINT fk_payload_satellite FOREIGN KEY (satellite_id) REFERENCES satellites(id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 3) Seed data (idempotent)
-- Launch Site
INSERT INTO launch_sites (id, name, location, pads_count, created_date, last_modified_date)
VALUES (1, 'Carthage Spaceport', 'Carthage, Tunisia', 2, NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name), location = VALUES(location), pads_count = VALUES(pads_count), last_modified_date = NOW();

-- Pads
INSERT INTO pads (id, code, status, launch_site_id, created_date, last_modified_date)
VALUES
    (1, 'PAD-A', 'ACTIVE', 1, NOW(), NOW()),
    (2, 'PAD-B', 'ACTIVE', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE code = VALUES(code), status = VALUES(status), launch_site_id = VALUES(launch_site_id), last_modified_date = NOW();

-- Rockets
INSERT INTO rockets (id, name, max_payload_leo, max_payload_sso, fairing_volume_m3, status, home_site_id, created_date, last_modified_date)
VALUES
    (1, 'Phoenix Heavy', 22800.0, 18000.0, 412.0, 'READY', 1, NOW(), NOW()),
    (2, 'Nebula 9', 15000.0, 12000.0, 350.0, 'INTEGRATION', 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name), status = VALUES(status), home_site_id = VALUES(home_site_id), last_modified_date = NOW();

-- Satellites
INSERT INTO satellites (id, code, name, customer, mass_kg, orbit_type, created_date, last_modified_date)
VALUES
    (1, 'SAT-001', 'ComSat-1',        'TelecomCorp',        1200.0, 'LEO', NOW(), NOW()),
    (2, 'SAT-002', 'EarthObs-Alpha',  'SpaceVision Inc',     850.0, 'SSO', NOW(), NOW()),
    (3, 'SAT-003', 'NavStar-7',       'Global Navigation',  2100.0, 'MEO', NOW(), NOW()),
    (4, 'SAT-004', 'WeatherEye-3',    'MeteoServices',      1500.0, 'GEO', NOW(), NOW())
ON DUPLICATE KEY UPDATE name = VALUES(name), customer = VALUES(customer), mass_kg = VALUES(mass_kg), orbit_type = VALUES(orbit_type), last_modified_date = NOW();

-- Sample Mission (future window to satisfy app-level validators)
INSERT INTO missions (id, code, window_start, window_end, status, pad_id, rocket_id, created_date, last_modified_date)
VALUES (1, 'MISSION-2025-001', '2025-12-07 22:15:59', '2025-12-09 22:15:59', 'SCHEDULED', 1, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE window_start = VALUES(window_start), window_end = VALUES(window_end), status = VALUES(status), last_modified_date = NOW();

-- Mission Payload
INSERT INTO mission_payloads (id, mission_id, satellite_id, slot_notes, created_date)
VALUES (1, 1, 1, 'Primary payload', NOW())
ON DUPLICATE KEY UPDATE slot_notes = VALUES(slot_notes);

-- 4) Helpful views (optional)
CREATE OR REPLACE VIEW v_mission_summary AS
SELECT m.id,
       m.code,
       m.window_start,
       m.window_end,
       m.status,
       p.code AS pad_code,
       r.name AS rocket_name
FROM missions m
         JOIN pads p   ON p.id = m.pad_id
         JOIN rockets r ON r.id = m.rocket_id;

-- 5) Done
SELECT 'Schema & seed complete.' AS status;
