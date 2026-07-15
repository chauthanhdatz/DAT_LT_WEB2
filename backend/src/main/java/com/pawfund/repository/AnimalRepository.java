package com.pawfund.repository;

import com.pawfund.entity.Animal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface AnimalRepository extends JpaRepository<Animal, Long>, JpaSpecificationExecutor<Animal> {
    long countByAdopted(boolean adopted);
    long countByStatus(String status);

    // Shelter-scoped queries
    Page<Animal> findByShelterId(Long shelterId, Pageable pageable);
    long countByShelterId(Long shelterId);
    long countByShelterIdAndStatus(Long shelterId, String status);
    long countByShelterIdAndAdopted(Long shelterId, boolean adopted);

    @Query("SELECT a FROM Animal a WHERE " +
           "(:name IS NULL OR LOWER(a.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:species IS NULL OR a.species = :species) AND " +
           "(:breed IS NULL OR LOWER(a.breed) LIKE LOWER(CONCAT('%', :breed, '%'))) AND " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:gender IS NULL OR a.gender = :gender)")
    Page<Animal> search(String name, String species, String breed, String status, String gender, Pageable pageable);

    @Query("SELECT a FROM Animal a WHERE a.shelter.id = :shelterId AND " +
           "(:name IS NULL OR LOWER(a.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
           "(:species IS NULL OR a.species = :species) AND " +
           "(:breed IS NULL OR LOWER(a.breed) LIKE LOWER(CONCAT('%', :breed, '%'))) AND " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:gender IS NULL OR a.gender = :gender)")
    Page<Animal> searchByShelter(Long shelterId, String name, String species, String breed, String status, String gender, Pageable pageable);
}
