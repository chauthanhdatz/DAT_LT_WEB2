package com.pawfund.repository;

import com.pawfund.entity.News;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NewsRepository extends JpaRepository<News, Long> {
    Page<News> findByPublishedTrue(Pageable pageable);
    Page<News> findByShelterId(Long shelterId, Pageable pageable);
    long countByShelterId(Long shelterId);
}
