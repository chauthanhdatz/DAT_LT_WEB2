package com.pawfund.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity quản lý quyên góp.
 * Liên kết với Shelter để cách ly dữ liệu.
 * Hỗ trợ 4 loại: MONEY (tiền), FOOD (thức ăn), MEDICINE (thuốc), SUPPLIES (vật dụng).
 */
@Entity
@Table(name = "donations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Donation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Trạm nhận quyên góp */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shelter_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Shelter shelter;

    /** Người quyên góp */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User user;

    /** Loại quyên góp: MONEY, FOOD, MEDICINE, SUPPLIES */
    @Column(name = "donation_type", nullable = false, length = 30)
    private String donationType = "MONEY";

    /** Số tiền (nếu loại MONEY) */
    @Column(precision = 12, scale = 2)
    private BigDecimal amount;

    /** Mô tả vật phẩm (nếu loại khác MONEY) */
    @Column(name = "item_description", columnDefinition = "TEXT")
    private String itemDescription;

    /** Lời nhắn của người quyên góp */
    @Column(columnDefinition = "TEXT")
    private String message;

    /** Trạng thái: PENDING, COMPLETED, CANCELLED */
    @Column(nullable = false, length = 30)
    private String status = "PENDING";

    /** Phương thức thanh toán: BANK_TRANSFER, VNPAY, MOMO, PAYOS, CASH */
    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    /** Mã giao dịch từ cổng thanh toán */
    @Column(name = "transaction_id", length = 200)
    private String transactionId;

    /** ID đăng ký donate định kỳ (nullable) */
    @Column(name = "subscription_id", length = 200)
    private String subscriptionId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (donationType == null) donationType = "MONEY";
        if (status == null) status = "PENDING";
    }
}
