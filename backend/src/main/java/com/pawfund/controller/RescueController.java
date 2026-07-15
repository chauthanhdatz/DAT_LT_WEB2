package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.*;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller quản lý cứu hộ: CRUD.
 */
@RestController
@RequestMapping("/api/rescues")
@RequiredArgsConstructor
@Tag(name = "Rescues", description = "API quản lý cứu hộ")
public class RescueController {

    private final CrudService crudService;
    private final com.pawfund.config.ShelterSecurityService shelterSecurity;

    @GetMapping
    @Operation(summary = "Danh sách cứu hộ")
    public ResponseEntity<ApiResponse<Page<Rescue>>> getAll(
            @RequestParam(required = false) Long shelterId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        // For phase 1, returning all. Pagination by shelter will be updated later.
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAllRescues(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Rescue>> getById(@PathVariable Long id) {
        Rescue rescue = crudService.getRescueById(id);
        return ResponseEntity.ok(ApiResponse.success("Thành công", rescue));
    }

    @PostMapping("/report")
    @Operation(summary = "Báo cáo cứu hộ (Public)")
    public ResponseEntity<ApiResponse<Rescue>> reportRescue(@RequestBody Rescue rescue) {
        // Public endpoint
        return ResponseEntity.ok(ApiResponse.success("Báo cáo thành công", crudService.createRescue(rescue)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Rescue>> create(@RequestBody Rescue rescue) {
        Long shelterId = shelterSecurity.getCurrentUserShelterId();
        if (shelterId == null && !shelterSecurity.isSuperAdmin()) {
            throw new IllegalArgumentException("Người dùng chưa được phân bổ vào trạm cứu hộ nào");
        }
        // Note: setting shelter in service layer would be better, but we do it manually here for now
        // To properly do this, we need Shelter entity. For CrudService, we can modify it later.
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createRescue(rescue)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Rescue>> update(@PathVariable Long id, @RequestBody Rescue rescue) {
        Rescue existing = crudService.getRescueById(id);
        if (!shelterSecurity.isSuperAdmin() && existing.getShelter() != null && !existing.getShelter().getId().equals(shelterSecurity.getCurrentUserShelterId())) {
            throw new com.pawfund.exception.ForbiddenShelterAccessException();
        }
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateRescue(id, rescue)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        Rescue existing = crudService.getRescueById(id);
        if (!shelterSecurity.isSuperAdmin() && existing.getShelter() != null && !existing.getShelter().getId().equals(shelterSecurity.getCurrentUserShelterId())) {
            throw new com.pawfund.exception.ForbiddenShelterAccessException();
        }
        crudService.deleteRescue(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
