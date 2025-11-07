package com.astranova.launchsys.web;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        Map<String, Object> error = new HashMap<>();
        error.put("error", "Resource Conflict");

        String message = ex.getMessage();

        // Parse the actual constraint violation
        if (message.contains("Duplicate entry")) {
            if (message.contains("missions.code")) {
                error.put("message", "Mission code already exists. Please use a different code.");
            } else {
                error.put("message", "A record with this data already exists.");
            }
        } else if (message.contains("foreign key constraint")) {
            error.put("message", "Referenced resource (rocket, pad, or satellite) does not exist or is not available.");
        } else {
            error.put("message", "Resource conflict detected. The selected pad or rocket may already be scheduled for this time window.");
        }

        error.put("details", message);
        error.put("timestamp", System.currentTimeMillis());

        System.err.println("=== DATA INTEGRITY VIOLATION ===");
        System.err.println(message);
        System.err.println("================================");

        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        Map<String, Object> error = new HashMap<>();
        error.put("error", "Invalid Request");
        error.put("message", ex.getMessage());
        error.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(MethodArgumentNotValidException ex) {
        Map<String, Object> error = new HashMap<>();
        Map<String, String> fieldErrors = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(fieldError -> {
            fieldErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
        });

        error.put("error", "Validation Error");
        error.put("message", "Invalid request data");
        error.put("fieldErrors", fieldErrors);
        error.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        Map<String, Object> error = new HashMap<>();
        error.put("error", "Internal Server Error");
        error.put("message", "An unexpected error occurred: " + ex.getMessage());
        error.put("timestamp", System.currentTimeMillis());

        // Log the full stack trace
        ex.printStackTrace();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}