package com.pawfund.controller;

import com.pawfund.dto.*;
import com.pawfund.service.AnimalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Controller quản lý động vật: CRUD, tìm kiếm, upload ảnh.
 */
@RestController
@RequestMapping("/api/animals")
@RequiredArgsConstructor
@Tag(name = "Animals", description = "API quản lý động vật")
public class AnimalController {

    private final AnimalService animalService;
    private final com.pawfund.config.ShelterSecurityService shelterSecurity;

    @GetMapping
    @Operation(summary = "Lấy danh sách động vật (phân trang)")
    public ResponseEntity<ApiResponse<Page<AnimalResponse>>> getAll(
            @RequestParam(required = false) Long shelterId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        // Note: For demo, AnimalService will be updated to handle shelterId filter
        return ResponseEntity.ok(ApiResponse.success("Thành công", animalService.getAll(pageable)));
    }

    @GetMapping("/search")
    @Operation(summary = "Tìm kiếm động vật đa tiêu chí")
    public ResponseEntity<ApiResponse<Page<AnimalResponse>>> search(
            @RequestParam(required = false) Long shelterId,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String species,
            @RequestParam(required = false) String breed,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String gender,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        // Note: AnimalService search will be updated
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                animalService.search(name, species, breed, status, gender, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Xem chi tiết động vật")
    public ResponseEntity<ApiResponse<AnimalResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", animalService.getById(id)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    @Operation(summary = "Tạo động vật mới")
    public ResponseEntity<ApiResponse<AnimalResponse>> create(
            @Valid @RequestPart("animal") AnimalRequest request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) {
        Long shelterId = shelterSecurity.getCurrentUserShelterId();
        if (shelterId == null) {
            if (shelterSecurity.isSuperAdmin()) {
                // Fallback for SUPER_ADMIN
                shelterId = 1L; // Assuming Shelter ID 1 exists from seeder
            } else {
                throw new IllegalArgumentException("Người dùng chưa được phân bổ vào trạm cứu hộ nào");
            }
        }
        if (request.getShelterId() == null) {
            request.setShelterId(shelterId);
        } else if (!shelterSecurity.isSuperAdmin() && !request.getShelterId().equals(shelterId)) {
             throw new com.pawfund.exception.ForbiddenShelterAccessException();
        }
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", animalService.create(request, images)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    @Operation(summary = "Cập nhật thông tin động vật")
    public ResponseEntity<ApiResponse<AnimalResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody AnimalRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", animalService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    @Operation(summary = "Xóa động vật")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        animalService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }

    @PostMapping("/{id}/images")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    @Operation(summary = "Upload thêm ảnh cho động vật")
    public ResponseEntity<ApiResponse<Void>> uploadImages(
            @PathVariable Long id,
            @RequestParam("images") List<MultipartFile> images) {
        animalService.uploadImages(id, images);
        return ResponseEntity.ok(ApiResponse.success("Upload ảnh thành công"));
    }

    @DeleteMapping("/images/{imageId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    @Operation(summary = "Xóa ảnh")
    public ResponseEntity<ApiResponse<Void>> deleteImage(@PathVariable Long imageId) {
        animalService.deleteImage(imageId);
        return ResponseEntity.ok(ApiResponse.success("Xóa ảnh thành công"));
    }
}
