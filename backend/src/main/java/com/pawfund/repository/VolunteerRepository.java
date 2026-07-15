package com.pawfund.repository;

import com.pawfund.entity.Volunteer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VolunteerRepository extends JpaRepository<Volunteer, Long> {
    Page<Volunteer> findByShelterId(Long shelterId, Pageable pageable);
    boolean existsByUserIdAndShelterId(Long userId, Long shelterId);
    long countByShelterId(Long shelterId);
}
