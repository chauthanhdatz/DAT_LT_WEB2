package com.pawfund.repository;

import com.pawfund.entity.Adoption;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AdoptionRepository extends JpaRepository<Adoption, Long> {
    List<Adoption> findByUserId(Long userId);
    Page<Adoption> findByShelterId(Long shelterId, Pageable pageable);
    Page<Adoption> findByShelterIdAndStatus(Long shelterId, String status, Pageable pageable);
    long countByStatus(String status);
    long countByShelterIdAndStatus(Long shelterId, String status);

    boolean existsByAnimalIdAndUserIdAndStatusIn(Long animalId, Long userId, List<String> statuses);
    boolean existsByAnimalIdAndStatusIn(Long animalId, List<String> statuses);

    List<Adoption> findByAnimalIdAndStatusIn(Long animalId, List<String> statuses);

    @Query("SELECT a FROM Adoption a WHERE a.animal.id = :animalId AND a.status IN :statuses AND a.id != :excludeId")
    List<Adoption> findOtherPendingByAnimalId(Long animalId, List<String> statuses, Long excludeId);
}
