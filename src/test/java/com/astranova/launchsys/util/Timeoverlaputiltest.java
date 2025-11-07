package com.astranova.launchsys.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class TimeOverlapUtilTest {

    @Test
    @DisplayName("Should detect overlapping windows correctly")
    void testDoWindowsOverlap_Overlapping() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 3, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 4, 10, 0);

        assertTrue(TimeOverlapUtil.doWindowsOverlap(startA, endA, startB, endB),
                "Windows should overlap when B starts before A ends");

        // Test symmetry
        assertTrue(TimeOverlapUtil.doWindowsOverlap(startB, endB, startA, endA),
                "Overlap detection should be symmetric");
    }

    @Test
    @DisplayName("Should detect non-overlapping windows correctly")
    void testDoWindowsOverlap_NonOverlapping() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 3, 10, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 4, 10, 0);

        assertFalse(TimeOverlapUtil.doWindowsOverlap(startA, endA, startB, endB),
                "Windows should not overlap when B starts after A ends");
    }

    @Test
    @DisplayName("Should detect windows that touch at boundaries")
    void testDoWindowsOverlap_TouchingBoundaries() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 3, 10, 0);

        // Windows that touch exactly at the boundary should not overlap
        assertFalse(TimeOverlapUtil.doWindowsOverlap(startA, endA, startB, endB),
                "Windows touching at exact boundary should not overlap");
    }

    @Test
    @DisplayName("Should detect complete containment")
    void testDoWindowsOverlap_CompleteContainment() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 4, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 3, 10, 0);

        assertTrue(TimeOverlapUtil.doWindowsOverlap(startA, endA, startB, endB),
                "Should detect overlap when one window completely contains another");
    }

    @Test
    @DisplayName("Should check windows within buffer correctly")
    void testAreWindowsWithinBuffer() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 2, 22, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 3, 22, 0);

        // 12 hours between windows
        assertTrue(TimeOverlapUtil.areWindowsWithinBuffer(startA, endA, startB, endB, 13),
                "Windows 12 hours apart should be within 13-hour buffer");

        assertFalse(TimeOverlapUtil.areWindowsWithinBuffer(startA, endA, startB, endB, 11),
                "Windows 12 hours apart should not be within 11-hour buffer");
    }

    @Test
    @DisplayName("Should calculate minimum gap between windows correctly")
    void testGetMinimumGapHours() {
        LocalDateTime startA = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endA = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime startB = LocalDateTime.of(2025, 3, 3, 10, 0);
        LocalDateTime endB = LocalDateTime.of(2025, 3, 4, 10, 0);

        long gap = TimeOverlapUtil.getMinimumGapHours(startA, endA, startB, endB);
        assertEquals(24, gap, "Gap between windows should be 24 hours");

        // Test overlapping windows
        LocalDateTime startC = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime endC = LocalDateTime.of(2025, 3, 3, 10, 0);
        long overlapGap = TimeOverlapUtil.getMinimumGapHours(startA, endA, startC, endC);
        assertEquals(-1, overlapGap, "Overlapping windows should return -1");
    }

    @Test
    @DisplayName("Should validate window correctly")
    void testIsValidWindow() {
        LocalDateTime start = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime validEnd = LocalDateTime.of(2025, 3, 2, 10, 0);
        LocalDateTime invalidEnd = LocalDateTime.of(2025, 2, 28, 10, 0);

        assertTrue(TimeOverlapUtil.isValidWindow(start, validEnd),
                "Window with end after start should be valid");

        assertFalse(TimeOverlapUtil.isValidWindow(start, invalidEnd),
                "Window with end before start should be invalid");

        assertFalse(TimeOverlapUtil.isValidWindow(start, start),
                "Window with same start and end should be invalid");

        assertFalse(TimeOverlapUtil.isValidWindow(null, validEnd),
                "Window with null start should be invalid");

        assertFalse(TimeOverlapUtil.isValidWindow(start, null),
                "Window with null end should be invalid");
    }

    @Test
    @DisplayName("Should calculate window duration correctly")
    void testGetWindowDurationHours() {
        LocalDateTime start = LocalDateTime.of(2025, 3, 1, 10, 0);
        LocalDateTime end = LocalDateTime.of(2025, 3, 3, 10, 0);

        long duration = TimeOverlapUtil.getWindowDurationHours(start, end);
        assertEquals(48, duration, "Duration should be 48 hours");
    }

    @Test
    @DisplayName("Should check if window is within range")
    void testIsWindowInRange() {
        LocalDateTime rangeStart = LocalDateTime.of(2025, 3, 1, 0, 0);
        LocalDateTime rangeEnd = LocalDateTime.of(2025, 3, 31, 23, 59);

        LocalDateTime windowStart = LocalDateTime.of(2025, 3, 15, 10, 0);
        LocalDateTime windowEnd = LocalDateTime.of(2025, 3, 17, 10, 0);

        assertTrue(TimeOverlapUtil.isWindowInRange(windowStart, windowEnd, rangeStart, rangeEnd),
                "Window within March should be in range");

        LocalDateTime outsideWindowStart = LocalDateTime.of(2025, 2, 28, 10, 0);
        LocalDateTime outsideWindowEnd = LocalDateTime.of(2025, 3, 2, 10, 0);

        assertFalse(TimeOverlapUtil.isWindowInRange(outsideWindowStart, outsideWindowEnd, rangeStart, rangeEnd),
                "Window starting in February should not be in March range");
    }
}