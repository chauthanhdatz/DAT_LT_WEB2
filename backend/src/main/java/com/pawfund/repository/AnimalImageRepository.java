package com.pawfund.repository;

import com.pawfund.entity.AnimalImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AnimalImageRepository extends JpaRepository<AnimalImage, Long> {
    List<AnimalImage> findByAnimalIdOrderBySortOrderAsc(Long animalId);
    Optional<AnimalImage> findByAnimalIdAndIsPrimaryTrue(Long animalId);
    void deleteByAnimalId(Long animalId);
    long countByAnimalId(Long animalId);
}
