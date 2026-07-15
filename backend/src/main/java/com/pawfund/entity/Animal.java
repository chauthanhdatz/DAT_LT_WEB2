package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity đại diện cho động vật được cứu hộ / nhận nuôi.
 * Liên kết với Shelter để cách ly dữ liệu theo trạm.
 */
@Entity
@Table(name = "animals")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Animal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm cứu hộ quản lý động vật này */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Tên động vật */
    @Column(nullable = false, length = 100)
    private String name;

    /** Loài: DOG, CAT, OTHER */
    @Column(nullable = false, length = 50)
    private String species;

    /** Giống (breed) */
    @Column(length = 100)
    private String breed;

    /** Tuổi tính theo tháng */
    @Column(name = "age_months")
    private Integer ageMonths;

    /** Giới tính: MALE, FEMALE */
    @Column(length = 20)
    private String gender;

    /** Cân nặng (kg) */
    private Double weight;

    /** Màu lông */
    @Column(length = 100)
    private String color;

    /** Tình trạng sức khỏe */
    @Column(name = "health_status", columnDefinition = "TEXT")
    private String healthStatus;

    /** Tình trạng cứu hộ: RESCUED, IN_TREATMENT, HEALTHY */
    @Column(name = "rescue_status", length = 50)
    private String rescueStatus;

    /** Đã nhận nuôi hay chưa */
    @Column(nullable = false)
    private Boolean adopted = false;

    /** Mô tả chi tiết */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** Ngày cứu hộ */
    @Column(name = "rescue_date")
    private LocalDate rescueDate;

    /** Trạng thái tổng thể: AVAILABLE, PENDING, ADOPTED, IN_TREATMENT, RESCUING */
    @Column(nullable = false, length = 30)
    private String status = "AVAILABLE";

    /** Đã tiêm vaccine chưa */
    private Boolean vaccinated = false;

    /** Đã triệt sản chưa */
    private Boolean neutered = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (adopted == null) adopted = false;
        if (vaccinated == null) vaccinated = false;
        if (neutered == null) neutered = false;
        if (status == null) status = "AVAILABLE";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
