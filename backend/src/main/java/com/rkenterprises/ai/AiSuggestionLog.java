package com.rkenterprises.ai;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_suggestion_logs")
public class AiSuggestionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "category_slug", length = 80)
    private String categorySlug;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String prompt;

    @Column(length = 80)
    private String occasion;

    @Column(length = 80)
    private String season;

    @Column(name = "order_type", length = 30)
    private String orderType;

    @Column(name = "provider_mode", nullable = false, length = 20)
    private String providerMode;

    @Column(name = "response_json", nullable = false, columnDefinition = "TEXT")
    private String responseJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public AiSuggestionLog() {}

    public UUID getId() { return id; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
    public void setOccasion(String occasion) { this.occasion = occasion; }
    public void setSeason(String season) { this.season = season; }
    public void setOrderType(String orderType) { this.orderType = orderType; }
    public void setProviderMode(String providerMode) { this.providerMode = providerMode; }
    public void setResponseJson(String responseJson) { this.responseJson = responseJson; }
    public Instant getCreatedAt() { return createdAt; }
}
