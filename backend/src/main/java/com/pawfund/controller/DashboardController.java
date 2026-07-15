package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.dto.DashboardStats;
import com.pawfund.entity.User;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Dashboard & Users", description = "API dashboard và quản lý người dùng")
public class DashboardController {
    private final CrudService crudService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<DashboardStats>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getDashboardStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (keyword != null && !keyword.isBlank()) {
            return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.searchUsers(keyword, pageable)));
        }
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAllUsers(pageable)));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getUserById(id)));
    }

    @GetMapping("/users/profile")
    public ResponseEntity<ApiResponse<User>> getProfile(Authentication auth) {
        Long userId = Long.parseLong(auth.getCredentials().toString());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getUserById(userId)));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(@PathVariable Long id, @RequestBody User user) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateUser(id, user)));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        crudService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
