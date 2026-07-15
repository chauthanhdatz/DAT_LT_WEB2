package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity hồ sơ y tế của động vật.
 * Liên kết với Shelter để cách ly dữ liệu.
 */
@Entity
@Table(name = "medical_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm quản lý hồ sơ y tế */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Động vật */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Animal animal;

    /** Loại hồ sơ: EXAM, VACCINE, SURGERY, TREATMENT */
    @Column(name = "record_type", nullable = false, length = 30)
    private String recordType;

    /** Chẩn đoán */
    @Column(columnDefinition = "TEXT")
    private String diagnosis;

    /** Phương pháp điều trị */
    @Column(columnDefinition = "TEXT")
    private String treatment;

    /** Thuốc sử dụng */
    @Column(columnDefinition = "TEXT")
    private String medication;

    /** Tên bác sĩ / người khám */
    @Column(name = "doctor_name", length = 100)
    private String doctorName;

    /** Ghi chú bổ sung */
    @Column(columnDefinition = "TEXT")
    private String note;

    /** Ngày khám / thực hiện */
    @Column(name = "record_date", nullable = false)
    private LocalDate recordDate;

    /** Ngày hẹn tái khám */
    @Column(name = "next_appointment")
    private LocalDate nextAppointment;

    /** Chi phí */
    @Column(precision = 12, scale = 2)
    private BigDecimal cost;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
