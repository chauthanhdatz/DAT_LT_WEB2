package com.pawfund.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity nhật ký hoạt động.
 * Ghi nhận mọi hành động: tạo, sửa, xóa trên các entity.
 */
@Entity
@Table(name = "activity_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người thực hiện */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    /** Hành động: CREATE, UPDATE, DELETE, LOGIN, LOGOUT */
    @Column(nullable = false, length = 50)
    private String action;

    /** Loại entity bị tác động: ANIMAL, ADOPTION, DONATION, ... */
    @Column(name = "entity_type", length = 50)
    private String entityType;

    /** ID của entity bị tác động */
    @Column(name = "entity_id")
    private Long entityId;

    /** Chi tiết hành động */
    @Column(columnDefinition = "TEXT")
    private String details;

    /** Địa chỉ IP */
    @Column(name = "ip_address", length = 50)
    private String ipAddress;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
