package com.rkenterprises.ai;

import com.rkenterprises.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final GroqAdvisorService advisorService;

    public AiController(GroqAdvisorService advisorService) {
        this.advisorService = advisorService;
    }

    @GetMapping("/status")
    public AiDtos.AiStatusResponse status() {
        return advisorService.getStatus();
    }

    @PostMapping("/suggest")
    public AiDtos.AiSuggestResponse suggest(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AiDtos.AiSuggestRequest request) {
        return advisorService.suggest(request, principal != null ? principal.getId() : null);
    }
}
