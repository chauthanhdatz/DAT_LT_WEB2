package com.pawfund.controller;

import com.pawfund.dto.ApiResponse;
import com.pawfund.entity.Donation;
import com.pawfund.service.CrudService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
@Tag(name = "Donations", description = "API quản lý quyên góp")
public class DonationController {

    private final CrudService crudService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<Donation>>> getAll(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success("Thành công",
                crudService.getAllDonations(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Donation>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getDonationById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Donation>>> getMyDonations(Authentication authentication) {
        Long userId = Long.parseLong(authentication.getCredentials().toString());
        return ResponseEntity.ok(ApiResponse.success("Thành công", crudService.getDonationsByUser(userId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Donation>> create(@RequestBody Donation donation) {
        return ResponseEntity.ok(ApiResponse.success("Quyên góp thành công", crudService.createDonation(donation)));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SUPER_ADMIN', 'SHELTER_OWNER')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        crudService.deleteDonation(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thành công"));
    }
}
