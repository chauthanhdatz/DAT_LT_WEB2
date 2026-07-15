package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity quản lý nhân viên trạm cứu hộ.
 * Liên kết 1-1 với User, thuộc về 1 Shelter.
 */
@Entity
@Table(name = "employees")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm quản lý nhân viên */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Tài khoản người dùng liên kết */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User user;

    /** Chức vụ */
    @Column(length = 100)
    private String position;

    /** Phòng ban */
    @Column(length = 100)
    private String department;

    /** Ngày bắt đầu làm việc */
    @Column(name = "hire_date")
    private LocalDate hireDate;

    /** Lương */
    @Column(precision = 12, scale = 2)
    private BigDecimal salary;

    /** Invite token (dùng khi mời nhân viên qua email) */
    @Column(name = "invite_token", length = 100)
    private String inviteToken;

    /** Thời hạn invite token */
    @Column(name = "invite_expires_at")
    private LocalDateTime inviteExpiresAt;

    /** Đang hoạt động */
    @Column(nullable = false)
    private Boolean active = true;

    /** Ghi chú */
    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (active == null) active = true;
    }
}
