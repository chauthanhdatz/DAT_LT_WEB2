package com.pawfund.repository;

import com.pawfund.entity.MedicalRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {
    List<MedicalRecord> findByAnimalIdOrderByRecordDateDesc(Long animalId);
    Page<MedicalRecord> findByShelterId(Long shelterId, Pageable pageable);
    long countByShelterId(Long shelterId);
}
