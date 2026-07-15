package com.pawfund.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ShelterRegistrationRequest {
    @NotBlank(message = "Tên trạm không được để trống")
    private String name;

    @NotBlank(message = "Địa chỉ không được để trống")
    private String address;

    @NotBlank(message = "Số điện thoại không được để trống")
    private String phone;

    @NotBlank(message = "Email không được để trống")
    private String email;

    private String description;
}
