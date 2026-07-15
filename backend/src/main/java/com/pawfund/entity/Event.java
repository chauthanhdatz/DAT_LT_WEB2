package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity quản lý sự kiện.
 * Liên kết với Shelter để cách ly dữ liệu.
 */
@Entity
@Table(name = "events")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm tổ chức sự kiện */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Tiêu đề sự kiện */
    @Column(nullable = false, length = 300)
    private String title;

    /** Mô tả chi tiết */
    @Column(columnDefinition = "TEXT")
    private String description;

    /** URL hình ảnh sự kiện */
    @Column(name = "image_url")
    private String imageUrl;

    /** Địa điểm tổ chức */
    @Column(length = 500)
    private String location;

    /** Thời gian bắt đầu */
    @Column(name = "start_date", nullable = false)
    private LocalDateTime startDate;

    /** Thời gian kết thúc */
    @Column(name = "end_date")
    private LocalDateTime endDate;

    /** Số lượng tham gia tối đa */
    @Column(name = "max_participants")
    private Integer maxParticipants;

    /** Số lượng đã đăng ký */
    @Column(name = "current_participants")
    private Integer currentParticipants = 0;

    /** Trạng thái: UPCOMING, ONGOING, COMPLETED, CANCELLED */
    @Column(nullable = false, length = 30)
    private String status = "UPCOMING";

    /** Người tạo sự kiện */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User createdBy;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (currentParticipants == null) currentParticipants = 0;
        if (status == null) status = "UPCOMING";
    }
}
