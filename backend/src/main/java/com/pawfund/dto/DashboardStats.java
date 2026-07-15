package com.pawfund.dto;

import lombok.*;
import java.math.BigDecimal;

/**
 * DTO thống kê cho Dashboard.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalAnimals;
    private long adoptedAnimals;
    private long inTreatmentAnimals;
    private long rescuingAnimals;
    private long availableAnimals;
    private long pendingAdoptions;
    private long completedAdoptions;
    private long totalDonations;
    private BigDecimal totalDonationAmount;
    private long totalUsers;
    private long totalEmployees;
    private long totalVolunteers;
    private long totalEvents;
    private long totalNews;
}
