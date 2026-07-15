package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.MedicalRecord;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
@RequiredArgsConstructor
@Tag(name = "Medical Records", description = "API hồ sơ y tế")
public class MedicalRecordController {

    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<MedicalRecord>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("recordDate").descending());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAllMedicalRecords(pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MedicalRecord>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getMedicalRecordById(id)));
    }

    @GetMapping("/animal/{animalId}")
    public ResponseEntity<ApiResponse<List<MedicalRecord>>> getByAnimal(@PathVariable Long animalId) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getMedicalRecordsByAnimal(animalId)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<MedicalRecord>> create(@RequestBody MedicalRecord record) {
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createMedicalRecord(record)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<MedicalRecord>> update(@PathVariable Long id, @RequestBody MedicalRecord record) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateMedicalRecord(id, record)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER', 'SHELTER_STAFF')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteMedicalRecord(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
