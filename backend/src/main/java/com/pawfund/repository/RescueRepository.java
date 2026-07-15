package com.pawfund.repository;

import com.pawfund.entity.Rescue;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RescueRepository extends JpaRepository<Rescue, Long> {
    Page<Rescue> findByShelterId(Long shelterId, Pageable pageable);
    long countByShelterId(Long shelterId);
    long countByShelterIdAndStatus(Long shelterId, String status);
}
