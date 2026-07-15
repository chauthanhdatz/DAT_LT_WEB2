package com.pawfund.repository;

import com.pawfund.entity.Shelter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShelterRepository extends JpaRepository<Shelter, Long> {
    Optional<Shelter> findBySlug(String slug);
    List<Shelter> findByStatus(String status);
    Page<Shelter> findByStatus(String status, Pageable pageable);
    Optional<Shelter> findByOwnerId(Long ownerId);
    boolean existsByOwnerId(Long ownerId);
    long countByStatus(String status);
}
