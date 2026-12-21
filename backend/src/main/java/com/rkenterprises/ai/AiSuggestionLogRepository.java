package com.rkenterprises.ai;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface AiSuggestionLogRepository extends JpaRepository<AiSuggestionLog, UUID> {}
