package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Notification;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "API thông báo")
public class NotificationController {
    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(Authentication auth) {
        Long userId = Long.parseLong(auth.getCredentials().toString());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getNotificationsByUser(userId)));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount(Authentication auth) {
        Long userId = Long.parseLong(auth.getCredentials().toString());
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                Map.of("count", crudService.getUnreadCount(userId))));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(@PathVariable Long id) {
        crudService.markAsRead(id);
        return ResponseEntity.ok(ApiResponse.success("Đã đánh dấu đã đọc"));
    }
}
