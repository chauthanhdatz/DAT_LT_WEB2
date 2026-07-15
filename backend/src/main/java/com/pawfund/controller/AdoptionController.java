package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Adoption;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/adoptions")
@RequiredArgsConstructor
@Tag(name = "Adoptions", description = "API quản lý nhận nuôi")
public class AdoptionController {

    private final CrudService crudService;

    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Page<Adoption>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAllAdoptions(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Adoption>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAdoptionById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Adoption>>> getMyAdoptions(Authentication authentication) {
        Long userId = Long.parseLong(authentication.getCredentials().toString());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAdoptionsByUser(userId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Adoption>> create(@RequestBody Adoption adoption) {
        return ResponseEntity.ok(ApiResponse.success("Đăng ký nhận nuôi thành công", crudService.createAdoption(adoption)));
    }

    @PutMapping("/{id}/approve")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Adoption>> approve(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Đã duyệt đơn", crudService.approveAdoption(id)));
    }

    @PutMapping("/{id}/reject")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Adoption>> reject(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Đã từ chối đơn",
                crudService.rejectAdoption(id, body.get("reason"))));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteAdoption(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
