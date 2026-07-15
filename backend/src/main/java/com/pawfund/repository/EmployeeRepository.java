package com.pawfund.repository;

import com.pawfund.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Page<Employee> findByShelterId(Long shelterId, Pageable pageable);
    Optional<Employee> findByUserId(Long userId);
    Optional<Employee> findByInviteToken(String inviteToken);
    boolean existsByUserId(Long userId);
    long countByShelterId(Long shelterId);
}
