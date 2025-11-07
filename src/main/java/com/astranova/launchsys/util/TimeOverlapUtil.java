package com.astranova.launchsys.util;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class TimeOverlapUtil {

    /**
     * Checks if two time windows overlap.
     * Windows overlap if: a.start < b.end AND a.end > b.start
     */


    public static boolean doWindowsOverlap(LocalDateTime startA, LocalDateTime endA,
                                           LocalDateTime startB, LocalDateTime endB) {
        if (startA == null || endA == null || startB == null || endB == null) {
            return false;
        }
        return startA.isBefore(endB) && endA.isAfter(startB);
    }

    /**
     * Checks if two windows are within a specified buffer time of each other.
     * This includes overlapping windows.
     */
    public static boolean areWindowsWithinBuffer(LocalDateTime startA, LocalDateTime endA,
                                                 LocalDateTime startB, LocalDateTime endB,
                                                 long bufferHours) {
        if (startA == null || endA == null || startB == null || endB == null) {
            return false;
        }

        // Expand window A by buffer on both sides
        LocalDateTime bufferedStartA = startA.minusHours(bufferHours);
        LocalDateTime bufferedEndA = endA.plusHours(bufferHours);

        // Check if buffered window A overlaps with window B
        return doWindowsOverlap(bufferedStartA, bufferedEndA, startB, endB);
    }

    /**
     * Calculates the minimum time gap between two non-overlapping windows.
     * Returns -1 if windows overlap.
     */
    public static long getMinimumGapHours(LocalDateTime startA, LocalDateTime endA,
                                          LocalDateTime startB, LocalDateTime endB) {
        if (doWindowsOverlap(startA, endA, startB, endB)) {
            return -1;
        }

        // Calculate gap between windows
        if (endA.isBefore(startB) || endA.isEqual(startB)) {
            // Window A is before Window B
            return ChronoUnit.HOURS.between(endA, startB);
        } else {
            // Window B is before Window A
            return ChronoUnit.HOURS.between(endB, startA);
        }
    }

    /**
     * Checks if a window is valid (end after start).
     */
    public static boolean isValidWindow(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            return false;
        }
        return end.isAfter(start);
    }

    /**
     * Calculates the duration of a window in hours.
     */
    public static long getWindowDurationHours(LocalDateTime start, LocalDateTime end) {
        if (!isValidWindow(start, end)) {
            return 0;
        }
        return ChronoUnit.HOURS.between(start, end);
    }

    /**
     * Checks if a window is within a date range.
     */
    public static boolean isWindowInRange(LocalDateTime windowStart, LocalDateTime windowEnd,
                                          LocalDateTime rangeStart, LocalDateTime rangeEnd) {
        if (!isValidWindow(windowStart, windowEnd) || !isValidWindow(rangeStart, rangeEnd)) {
            return false;
        }
        return !windowStart.isBefore(rangeStart) && !windowEnd.isAfter(rangeEnd);
    }
    /** Alias for backward compatibility */
    public static boolean overlaps(LocalDateTime startA, LocalDateTime endA,
                                   LocalDateTime startB, LocalDateTime endB) {
        return doWindowsOverlap(startA, endA, startB, endB);
    }

}