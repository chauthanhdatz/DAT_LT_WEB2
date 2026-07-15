package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity quản lý thông tin cứu hộ động vật.
 * Liên kết với Shelter để cách ly dữ liệu.
 */
@Entity
@Table(name = "rescues")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Rescue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm tiếp nhận cứu hộ */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Động vật được cứu hộ (nullable — chưa tạo animal record ngay) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Animal animal;

    /** Địa điểm cứu hộ */
    @Column(nullable = false, length = 500)
    private String location;

    /** Tọa độ latitude (vị trí bản đồ) */
    @Column(name = "latitude")
    private Double latitude;

    /** Tọa độ longitude (vị trí bản đồ) */
    @Column(name = "longitude")
    private Double longitude;

    /** Tên người báo tin */
    @Column(name = "reporter_name", length = 100)
    private String reporterName;

    /** Số điện thoại người báo tin */
    @Column(name = "reporter_phone", length = 20)
    private String reporterPhone;

    /** Email người báo tin */
    @Column(name = "reporter_email", length = 100)
    private String reporterEmail;

    /** Mô tả tình trạng */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** URL ảnh hiện trường */
    @Column(name = "image_url")
    private String imageUrl;

    /** Người thực hiện cứu hộ (nhân viên / tình nguyện viên) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rescuer_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User rescuer;

    /** Chi phí cứu hộ */
    @Column(precision = 12, scale = 2)
    private BigDecimal cost;

    /** Ghi chú kết quả */
    @Column(columnDefinition = "TEXT")
    private String note;

    /** Trạng thái: REPORTED, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED */
    @Column(nullable = false, length = 30)
    private String status = "REPORTED";

    /** Ngày giờ cứu hộ */
    @Column(name = "rescue_date")
    private LocalDateTime rescueDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) status = "REPORTED";
        if (rescueDate == null) rescueDate = LocalDateTime.now();
    }
}
