package com.pawfund.controller;

import com.pawfund.config.ShelterSecurityService;
import com.pawfund.dto.ApiResponse;
import com.pawfund.dto.ShelterRegistrationRequest;
import com.pawfund.dto.ShelterResponse;
import com.pawfund.entity.User;
import com.pawfund.service.ShelterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/shelters")
@RequiredArgsConstructor
@Tag(name = "Shelters", description = "API quản lý trạm cứu hộ (đăng ký, duyệt, thông tin)")
public class ShelterController {

    private final ShelterService shelterService;
    private final ShelterSecurityService shelterSecurity;

    @PostMapping("/register")
    @Operation(summary = "Đăng ký mở trạm cứu hộ mới (Cần đăng nhập, trạng thái ban đầu PENDING)")
    public ResponseEntity<ApiResponse<ShelterResponse>> register(@Valid @RequestBody ShelterRegistrationRequest request) {
        User user = shelterSecurity.getCurrentUser();
        if (user == null) {
            throw new IllegalArgumentException("Vui lòng đăng nhập để đăng ký trạm");
        }
        return ResponseEntity.ok(ApiResponse.success("Đăng ký trạm thành công, vui lòng chờ duyệt", 
                shelterService.registerShelter(request, user.getId())));
    }

    @GetMapping("/active")
    @Operation(summary = "Lấy danh sách các trạm cứu hộ đang hoạt động (Public)")
    public ResponseEntity<ApiResponse<Page<ShelterResponse>>> getActiveShelters(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Thành công", shelterService.getActiveShelters(pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Xem thông tin trạm theo ID (Public)")
    public ResponseEntity<ApiResponse<ShelterResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", shelterService.getShelterById(id)));
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Xem thông tin trạm theo Slug (Public)")
    public ResponseEntity<ApiResponse<ShelterResponse>> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", shelterService.getShelterBySlug(slug)));
    }

    // --- SUPER ADMIN ENDPOINTS ---

    @GetMapping("/admin/pending")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Lấy danh sách trạm đang chờ duyệt (SUPER_ADMIN)")
    public ResponseEntity<ApiResponse<Page<ShelterResponse>>> getPendingShelters(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success("Thành công", shelterService.getPendingShelters(pageable)));
    }

    @PutMapping("/admin/{id}/approve")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Duyệt trạm cứu hộ (SUPER_ADMIN)")
    public ResponseEntity<ApiResponse<ShelterResponse>> approveShelter(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Duyệt trạm thành công", shelterService.approveShelter(id)));
    }

    @PutMapping("/admin/{id}/suspend")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Đình chỉ trạm cứu hộ (SUPER_ADMIN)")
    public ResponseEntity<ApiResponse<ShelterResponse>> suspendShelter(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Đã đình chỉ trạm", shelterService.suspendShelter(id)));
    }
}
