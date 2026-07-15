package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Volunteer;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/volunteers")
@RequiredArgsConstructor
@Tag(name = "Volunteers", description = "API quản lý tình nguyện viên")
public class VolunteerController {

    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Volunteer>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getAllVolunteers(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Volunteer>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getVolunteerById(id)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Volunteer>> create(@RequestBody Volunteer volunteer) {
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createVolunteer(volunteer)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Volunteer>> update(@PathVariable Long id, @RequestBody Volunteer volunteer) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateVolunteer(id, volunteer)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteVolunteer(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
