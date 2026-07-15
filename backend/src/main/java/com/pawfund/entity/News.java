package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity quản lý tin tức / bài viết.
 * Liên kết với Shelter để cách ly dữ liệu.
 */
@Entity
@Table(name = "news")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class News {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm đăng tin */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Tiêu đề bài viết */
    @Column(nullable = false, length = 300)
    private String title;

    /** Slug URL thân thiện SEO */
    @Column(length = 300)
    private String slug;

    /** Nội dung chi tiết (HTML) */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    /** URL hình ảnh đại diện */
    @Column(name = "image_url")
    private String imageUrl;

    /** Tóm tắt ngắn */
    @Column(length = 500)
    private String summary;

    /** Đã xuất bản chưa */
    @Column(nullable = false)
    private Boolean published = false;

    /** Tác giả */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User author;

    /** Thời gian xuất bản */
    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (published == null) published = false;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
