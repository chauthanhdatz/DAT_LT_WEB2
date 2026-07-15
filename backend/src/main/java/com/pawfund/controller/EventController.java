package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Event;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@Tag(name = "Events", description = "API quản lý sự kiện")
public class EventController {
    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Event>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getAllEvents(PageRequest.of(page, size, Sort.by("startDate").descending()))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Event>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getEventById(id)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Event>> create(@RequestBody Event event) {
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createEvent(event)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Event>> update(@PathVariable Long id, @RequestBody Event event) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateEvent(id, event)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteEvent(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }

    @PostMapping("/{id}/register")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Event>> registerEvent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Đăng ký tham gia thành công", crudService.registerEvent(id)));
    }
}
