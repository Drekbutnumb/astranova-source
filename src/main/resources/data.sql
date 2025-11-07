-- Seed Data for Launch Scheduler System

-- Launch Sites
INSERT INTO launch_sites (id, name, location, pads_count, created_date, last_modified_date)
VALUES (1, 'Carthage Spaceport', 'Carthage, Tunisia', 2, NOW(), NOW())
    ON DUPLICATE KEY UPDATE name = name;

-- Pads
INSERT INTO pads (id, code, status, launch_site_id, created_date, last_modified_date)
VALUES
    (1, 'PAD-A', 'ACTIVE', 1, NOW(), NOW()),
    (2, 'PAD-B', 'ACTIVE', 1, NOW(), NOW())
    ON DUPLICATE KEY UPDATE code = code;

-- Rockets
INSERT INTO rockets (id, name, max_payload_leo, max_payload_sso, fairing_volume_m3, status, home_site_id, created_date, last_modified_date)
VALUES
    (1, 'Phoenix Heavy', 22800.0, 18000.0, 412.0, 'READY', 1, NOW(), NOW()),
    (2, 'Nebula 9', 15000.0, 12000.0, 350.0, 'INTEGRATION', 1, NOW(), NOW())
    ON DUPLICATE KEY UPDATE name = name;

-- Satellites
INSERT INTO satellites (id, code, name, customer, mass_kg, orbit_type, created_date, last_modified_date)
VALUES
    (1, 'SAT-001', 'ComSat-1',        'TelecomCorp',        1200.0, 'LEO', NOW(), NOW()),
    (2, 'SAT-002', 'EarthObs-Alpha',  'SpaceVision Inc',     850.0, 'SSO', NOW(), NOW()),
    (3, 'SAT-003', 'NavStar-7',       'Global Navigation',  2100.0, 'MEO', NOW(), NOW()),
    (4, 'SAT-004', 'WeatherEye-3',    'MeteoServices',      1500.0, 'GEO', NOW(), NOW())
    ON DUPLICATE KEY UPDATE name = VALUES(name);


-- Sample Mission (non-overlapping)
INSERT INTO missions (id, code, window_start, window_end, status, pad_id, rocket_id, created_date, last_modified_date)
VALUES (1, 'MISSION-2025-001', '2025-03-15 10:00:00', '2025-03-17 10:00:00', 'SCHEDULED', 1, 1, NOW(), NOW())
    ON DUPLICATE KEY UPDATE code = code;

-- Mission Payload
INSERT INTO mission_payloads (id, mission_id, satellite_id, slot_notes, created_date)
VALUES (1, 1, 1, 'Primary payload', NOW())
    ON DUPLICATE KEY UPDATE slot_notes = slot_notes;