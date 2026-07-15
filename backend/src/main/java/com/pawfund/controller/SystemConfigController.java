package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.SystemConfig;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/configs")
@RequiredArgsConstructor
@Tag(name = "System Config", description = "API quản lý cấu hình hệ thống")
public class SystemConfigController {

    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SystemConfig>>> getAllConfigs() {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getAllConfigs()));
    }

    @GetMapping("/{key}")
    public ResponseEntity<ApiResponse<SystemConfig>> getConfigByKey(@PathVariable String key) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getConfigByKey(key)));
    }

    @PutMapping("/{key}")
    public ResponseEntity<ApiResponse<SystemConfig>> updateConfig(@PathVariable String key, @RequestBody SystemConfig config) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", crudService.updateConfig(key, config)));
    }
}
