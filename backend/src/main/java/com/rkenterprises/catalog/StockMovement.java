package com.rkenterprises.catalog;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "stock_movements")
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variant_id", nullable = false)
    private ProductVariant variant;

    @Column(nullable = false)
    private int delta;

    @Column(nullable = false, length = 40)
    private String reason;

    @Column(name = "reference_id", length = 100)
    private String referenceId;

    @Column(length = 255)
    private String notes;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public StockMovement() {}

    public StockMovement(ProductVariant variant, int delta, String reason, String referenceId, String notes, UUID createdBy) {
        this.variant = variant;
        this.delta = delta;
        this.reason = reason;
        this.referenceId = referenceId;
        this.notes = notes;
        this.createdBy = createdBy;
    }

    public UUID getId() { return id; }
    public ProductVariant getVariant() { return variant; }
    public int getDelta() { return delta; }
    public String getReason() { return reason; }
    public String getReferenceId() { return referenceId; }
    public String getNotes() { return notes; }
    public UUID getCreatedBy() { return createdBy; }
    public Instant getCreatedAt() { return createdAt; }
}
