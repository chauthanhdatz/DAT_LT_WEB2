package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity đại diện cho người dùng hệ thống.
 * Liên kết với Role để phân quyền: SUPER_ADMIN, SHELTER_OWNER, SHELTER_STAFF, VOLUNTEER, ADOPTER.
 * Liên kết với Shelter (nullable) cho nhân viên/volunteer trạm.
 */
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Tên đăng nhập (unique) */
    @Column(unique = true, nullable = false, length = 50)
    private String username;

    /** Email (unique) */
    @Column(unique = true, nullable = false, length = 100)
    private String email;

    /** Mật khẩu đã mã hóa BCrypt */
    @Column(nullable = false)
    @JsonIgnore
    private String password;

    /** Họ và tên đầy đủ */
    @Column(name = "full_name", length = 100)
    private String fullName;

    /** Số điện thoại */
    @Column(length = 20)
    private String phone;

    /** Địa chỉ */
    @Column(length = 500)
    private String address;

    /** CCCD/CMND (dùng cho adoption) */
    @Column(name = "id_card", length = 20)
    private String idCard;

    /** URL ảnh đại diện */
    @Column(name = "avatar_url")
    private String avatarUrl;

    /** Vai trò người dùng – quan hệ Many-to-One với bảng roles */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    /** Trạm cứu hộ mà user thuộc về (nullable cho SUPER_ADMIN và ADOPTER) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id")
    @JsonIgnore
    private Shelter shelter;

    /** Trạng thái hoạt động */
    @Column(nullable = false)
    private Boolean active = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (active == null) active = true;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
