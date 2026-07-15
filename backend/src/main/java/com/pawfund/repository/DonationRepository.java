package com.pawfund.repository;

import com.pawfund.entity.Donation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByUserId(Long userId);
    Page<Donation> findByShelterId(Long shelterId, Pageable pageable);
    Page<Donation> findByShelterIdAndStatus(Long shelterId, String status, Pageable pageable);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.status = 'COMPLETED'")
    BigDecimal getTotalDonationAmount();

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.shelter.id = :shelterId AND d.status = 'COMPLETED'")
    BigDecimal getTotalDonationAmountByShelter(Long shelterId);

    long countByShelterId(Long shelterId);
    long countByShelterIdAndStatus(Long shelterId, String status);
}
