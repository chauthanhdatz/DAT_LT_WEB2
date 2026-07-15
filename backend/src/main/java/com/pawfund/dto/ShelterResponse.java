package com.pawfund.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ShelterResponse {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String address;
    private String phone;
    private String email;
    private String taxCode;
    private String licenseNumber;
    private String licenseFileUrl;
    private String status;
    private String bankName;
    private String bankAccount;
    private String bankOwner;
    private String logoUrl;
    private Long ownerId;
    private LocalDateTime createdAt;
}
