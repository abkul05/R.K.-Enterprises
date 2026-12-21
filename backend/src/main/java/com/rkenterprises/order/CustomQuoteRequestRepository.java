package com.rkenterprises.order;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CustomQuoteRequestRepository extends JpaRepository<CustomQuoteRequest, UUID> {
    List<CustomQuoteRequest> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<CustomQuoteRequest> findAllByOrderByCreatedAtDesc();
}
