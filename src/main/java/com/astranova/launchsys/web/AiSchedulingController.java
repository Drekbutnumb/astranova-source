package com.astranova.launchsys.web;

import com.astranova.launchsys.dto.ScheduleRequest;
import com.astranova.launchsys.dto.ScheduleSuggestion;
import com.astranova.launchsys.service.AiSchedulingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai/schedule")
public class AiSchedulingController {

    private final AiSchedulingService ai;

    public AiSchedulingController(AiSchedulingService ai) {
        this.ai = ai;
    }

    @PostMapping("/suggest")
    public ResponseEntity<ScheduleSuggestion> suggest(@Valid @RequestBody ScheduleRequest req) {
        return ResponseEntity.ok(ai.suggest(req));
    }

    @PostMapping("/autobook")
    public ResponseEntity<ScheduleSuggestion> autoBook(@Valid @RequestBody ScheduleRequest req) {
        ScheduleSuggestion out = ai.autoBook(req);
        // If auto-booked, return 201; else 200 with message/alternatives
        return (out.message() != null && out.message().startsWith("Auto-booked"))
                ? ResponseEntity.status(201).body(out)
                : ResponseEntity.ok(out);
    }
}
