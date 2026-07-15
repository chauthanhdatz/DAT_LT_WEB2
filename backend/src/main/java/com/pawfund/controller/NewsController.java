package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.News;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/news")
@RequiredArgsConstructor
@Tag(name = "News", description = "API quản lý tin tức")
public class NewsController {
    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<News>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getAllNews(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/published")
    public ResponseEntity<ApiResponse<Page<News>>> getPublished(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getPublishedNews(PageRequest.of(page, size, Sort.by("publishedAt").descending()))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<News>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getNewsById(id)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<News>> create(@RequestBody News news) {
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createNews(news)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<News>> update(@PathVariable Long id, @RequestBody News news) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateNews(id, news)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteNews(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
