package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity quản lý tình nguyện viên.
 * Liên kết với Shelter để cách ly dữ liệu.
 */
@Entity
@Table(name = "volunteers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Volunteer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm quản lý tình nguyện viên */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Tài khoản người dùng đăng ký tình nguyện */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User user;

    /** Kỹ năng */
    @Column(columnDefinition = "TEXT")
    private String skills;

    /** Thời gian có thể tham gia */
    @Column(length = 255)
    private String availability;

    /** Trạng thái: PENDING, APPROVED, REJECTED */
    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    /** Ghi chú */
    @Column(columnDefinition = "TEXT")
    private String note;

    /** Ngày tham gia */
    @Column(name = "join_date")
    private LocalDateTime joinDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) status = "PENDING";
    }
}
