package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Employee;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
@Tag(name = "Employees", description = "API quản lý nhân viên")
public class EmployeeController {

    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Employee>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getAllEmployees(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Employee>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getEmployeeById(id)));
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER')")
    public ResponseEntity<ApiResponse<Employee>> create(@RequestBody Employee employee) {
        return ResponseEntity.ok(ApiResponse.success("Tạo thành công", crudService.createEmployee(employee)));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER')")
    public ResponseEntity<ApiResponse<Employee>> update(@PathVariable Long id, @RequestBody Employee employee) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateEmployee(id, employee)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteEmployee(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
