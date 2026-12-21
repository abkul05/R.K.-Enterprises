package com.rkenterprises.catalog;

import jakarta.persistence.*;

@Entity
@Table(name = "product_features")
public class ProductFeature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "feature_label", nullable = false, length = 120)
    private String featureLabel;

    @Column(name = "feature_value", nullable = false, length = 255)
    private String featureValue;

    public ProductFeature() {}

    public ProductFeature(Product product, String featureLabel, String featureValue) {
        this.product = product;
        this.featureLabel = featureLabel;
        this.featureValue = featureValue;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public String getFeatureLabel() { return featureLabel; }
    public void setFeatureLabel(String featureLabel) { this.featureLabel = featureLabel; }
    public String getFeatureValue() { return featureValue; }
    public void setFeatureValue(String featureValue) { this.featureValue = featureValue; }
}
