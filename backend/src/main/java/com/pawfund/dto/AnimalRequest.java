package com.pawfund.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.time.LocalDate;

/**
 * DTO request cho tạo/cập nhật động vật.
 * Ảnh sẽ upload riêng qua multipart.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnimalRequest {
    private Long shelterId;

    @NotBlank(message = "Tên động vật không được để trống")
    private String name;

    @NotBlank(message = "Loài không được để trống")
    private String species;

    private String breed;
    private Integer ageMonths;
    private String gender;
    private Double weight;
    private String color;
    private String healthStatus;
    private String rescueStatus;
    private Boolean adopted;
    private String description;
    private LocalDate rescueDate;
    private String status;
    private Boolean vaccinated;
    private Boolean neutered;
}
