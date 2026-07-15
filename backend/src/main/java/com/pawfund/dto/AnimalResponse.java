package com.pawfund.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO response cho động vật – bao gồm danh sách ảnh.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnimalResponse {
    private Long id;
    private String name;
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
    private List<ImageDto> images;
    private String primaryImage;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ImageDto {
        private Long id;
        private String imageUrl;
        private Boolean isPrimary;
        private Integer sortOrder;
    }
}
