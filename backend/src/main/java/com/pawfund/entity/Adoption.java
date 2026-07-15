package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity quản lý đơn đăng ký nhận nuôi động vật.
 * State machine: DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → AGREEMENT_SIGNED → COMPLETED
 * Nhánh REJECTED/CANCELLED ở bất kỳ bước nào trước COMPLETED.
 */
@Entity
@Table(name = "adoptions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Adoption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm cứu hộ liên quan */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Động vật được đăng ký nhận nuôi */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Animal animal;

    /** Người đăng ký nhận nuôi */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User user;

    /** Lời nhắn / lý do nhận nuôi */
    @Column(columnDefinition = "TEXT")
    private String message;

    /** Trạng thái: DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, AGREEMENT_SIGNED, COMPLETED, REJECTED, CANCELLED */
    @Column(nullable = false, length = 30)
    private String status = "SUBMITTED";

    /** Lý do từ chối (nếu REJECTED) */
    @Column(name = "reject_reason", columnDefinition = "TEXT")
    private String rejectReason;

    /** Lịch hẹn giao nhận */
    @Column(name = "appointment_date")
    private LocalDateTime appointmentDate;

    /** URL hợp đồng nhận nuôi PDF */
    @Column(name = "contract_url", length = 500)
    private String contractUrl;

    /** Hash SHA-256 của file PDF chống chỉnh sửa */
    @Column(name = "contract_hash", length = 64)
    private String contractHash;

    /** Mã hợp đồng UUID duy nhất */
    @Column(name = "contract_code", unique = true, length = 36)
    private String contractCode;

    /** Chữ ký base64 (nếu dùng canvas ký tay) */
    @Column(name = "signature_data", columnDefinition = "LONGTEXT")
    private String signatureData;

    /** Thời gian ký */
    @Column(name = "signed_at")
    private LocalDateTime signedAt;

    /** IP người ký */
    @Column(name = "signer_ip", length = 50)
    private String signerIp;

    /** Họ tên người nhận nuôi (snapshot lúc nộp đơn) */
    @Column(name = "adopter_full_name", length = 100)
    private String adopterFullName;

    /** CCCD/CMND người nhận nuôi */
    @Column(name = "adopter_id_card", length = 20)
    private String adopterIdCard;

    /** SĐT người nhận nuôi */
    @Column(name = "adopter_phone", length = 20)
    private String adopterPhone;

    /** Email người nhận nuôi */
    @Column(name = "adopter_email", length = 100)
    private String adopterEmail;

    /** Địa chỉ người nhận nuôi */
    @Column(name = "adopter_address", length = 500)
    private String adopterAddress;

    /** Điều kiện sống (mô tả nhà ở, có sân không, etc.) */
    @Column(name = "living_conditions", columnDefinition = "TEXT")
    private String livingConditions;

    /** Cam kết tài chính */
    @Column(name = "financial_commitment", columnDefinition = "TEXT")
    private String financialCommitment;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private Long version;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = "SUBMITTED";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
