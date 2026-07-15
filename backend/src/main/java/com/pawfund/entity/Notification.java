package com.pawfund.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity thông báo cho người dùng.
 * Hỗ trợ đánh dấu đã đọc, link điều hướng, phân loại type.
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người nhận thông báo */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Tiêu đề thông báo */
    @Column(nullable = false, length = 200)
    private String title;

    /** Nội dung thông báo */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    /** Loại thông báo: ADOPTION, DONATION, SYSTEM, EVENT */
    @Column(length = 50)
    private String type;

    /** Đã đọc chưa */
    @Column(name = "is_read", nullable = false)
    private Boolean isRead = false;

    /** Link điều hướng khi click */
    @Column(length = 500)
    private String link;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (isRead == null) isRead = false;
    }
}
