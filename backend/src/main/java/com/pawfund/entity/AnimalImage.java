package com.pawfund.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * Entity lưu trữ hình ảnh của động vật.
 * Hỗ trợ upload nhiều ảnh, đánh dấu ảnh chính và thứ tự sắp xếp.
 */
@Entity
@Table(name = "animal_images")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnimalImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Động vật sở hữu ảnh */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false)
    private Animal animal;

    /** URL / đường dẫn file ảnh */
    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    /** Đánh dấu ảnh chính (hiển thị thumbnail) */
    @Column(name = "is_primary", nullable = false)
    private Boolean isPrimary = false;

    /** Thứ tự sắp xếp */
    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (isPrimary == null) isPrimary = false;
        if (sortOrder == null) sortOrder = 0;
    }
}
