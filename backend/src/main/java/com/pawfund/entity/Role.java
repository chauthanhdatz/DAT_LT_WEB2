package com.pawfund.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Entity đại diện cho vai trò người dùng trong hệ thống.
 * Các vai trò mặc định: ADMIN, EMPLOYEE, USER
 */
@Entity
@Table(name = "roles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Tên vai trò (unique): ADMIN, EMPLOYEE, USER */
    @Column(unique = true, nullable = false, length = 50)
    private String name;

    /** Mô tả vai trò */
    @Column(length = 255)
    private String description;
}
