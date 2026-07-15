package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity đại diện cho trạm cứu hộ.
 * Mỗi trạm có owner riêng, thông tin ngân hàng, giấy phép.
 * Trạng thái: PENDING_APPROVAL -> ACTIVE / SUSPENDED
 */
@Entity
@Table(name = "shelters")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shelter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Tên trạm cứu hộ */
    @Column(nullable = false, length = 200)
    private String name;

    /** Slug URL thân thiện SEO */
    @Column(unique = true, length = 200)
    private String slug;

    /** Mô tả về trạm */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** Địa chỉ */
    @Column(nullable = false, length = 500)
    private String address;

    /** Số điện thoại */
    @Column(length = 20)
    private String phone;

    /** Email liên hệ */
    @Column(length = 100)
    private String email;

    /** Mã số thuế / giấy phép hoạt động */
    @Column(name = "tax_code", length = 50)
    private String taxCode;

    /** Số giấy phép */
    @Column(name = "license_number", length = 100)
    private String licenseNumber;

    /** URL file giấy phép đã upload */
    @Column(name = "license_file_url")
    private String licenseFileUrl;

    /** Trạng thái trạm */
    @Column(nullable = false, length = 30)
    private String status = "PENDING_APPROVAL";

    /** Tên ngân hàng nhận donate */
    @Column(name = "bank_name", length = 100)
    private String bankName;

    /** Số tài khoản ngân hàng */
    @Column(name = "bank_account", length = 50)
    private String bankAccount;

    /** Chủ tài khoản ngân hàng */
    @Column(name = "bank_owner", length = 100)
    private String bankOwner;

    /** URL logo trạm */
    @Column(name = "logo_url")
    private String logoUrl;

    /** Chủ trạm (SHELTER_OWNER) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    @JsonIgnore
    private User owner;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = "PENDING_APPROVAL";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
