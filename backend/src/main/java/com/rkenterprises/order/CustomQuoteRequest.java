package com.rkenterprises.order;

import com.rkenterprises.catalog.Product;
import com.rkenterprises.user.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "quote_requests")
public class CustomQuoteRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "category_slug", length = 80)
    private String categorySlug;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(name = "requested_qty", nullable = false)
    private int requestedQty;

    @Column(name = "target_fabric", length = 140)
    private String targetFabric;

    @Column(name = "custom_specs", columnDefinition = "TEXT")
    private String customSpecs;

    @Column(name = "target_delivery_date", length = 40)
    private String targetDeliveryDate;

    @Column(name = "quoted_unit_price", precision = 12, scale = 2)
    private BigDecimal quotedUnitPrice;

    @Column(name = "admin_notes", columnDefinition = "TEXT")
    private String adminNotes;

    @Column(name = "attachment_filename", length = 255)
    private String attachmentFilename;

    @Column(name = "attachment_content_type", length = 100)
    private String attachmentContentType;

    @Column(name = "attachment_path", length = 500)
    private String attachmentPath;

    @Column(nullable = false, length = 30)
    private String status = "OPEN";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public CustomQuoteRequest() {}

    @PreUpdate
    void touch() { this.updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getCategorySlug() { return categorySlug; }
    public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public int getRequestedQty() { return requestedQty; }
    public void setRequestedQty(int requestedQty) { this.requestedQty = requestedQty; }
    public String getTargetFabric() { return targetFabric; }
    public void setTargetFabric(String targetFabric) { this.targetFabric = targetFabric; }
    public String getCustomSpecs() { return customSpecs; }
    public void setCustomSpecs(String customSpecs) { this.customSpecs = customSpecs; }
    public String getTargetDeliveryDate() { return targetDeliveryDate; }
    public void setTargetDeliveryDate(String targetDeliveryDate) { this.targetDeliveryDate = targetDeliveryDate; }
    public BigDecimal getQuotedUnitPrice() { return quotedUnitPrice; }
    public void setQuotedUnitPrice(BigDecimal quotedUnitPrice) { this.quotedUnitPrice = quotedUnitPrice; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    public String getAttachmentFilename() { return attachmentFilename; }
    public void setAttachmentFilename(String attachmentFilename) { this.attachmentFilename = attachmentFilename; }
    public String getAttachmentContentType() { return attachmentContentType; }
    public void setAttachmentContentType(String attachmentContentType) { this.attachmentContentType = attachmentContentType; }
    public String getAttachmentPath() { return attachmentPath; }
    public void setAttachmentPath(String attachmentPath) { this.attachmentPath = attachmentPath; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
