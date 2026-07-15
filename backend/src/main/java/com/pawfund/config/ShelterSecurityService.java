package com.pawfund.config;

import com.pawfund.entity.User;
import com.pawfund.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Bean kiểm tra quyền truy cập dữ liệu theo shelter.
 * Được sử dụng trong @PreAuthorize annotations.
 * VD: @PreAuthorize("@shelterSecurity.belongsToShelter(#shelterId)")
 */
@Component("shelterSecurity")
@RequiredArgsConstructor
public class ShelterSecurityService {

    private final UserRepository userRepository;

    /**
     * Kiểm tra user hiện tại thuộc shelter cụ thể.
     * SUPER_ADMIN luôn có quyền trên mọi shelter.
     */
    public boolean belongsToShelter(Long shelterId) {
        if (shelterId == null) return false;
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;

        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return false;

        // SUPER_ADMIN có quyền trên tất cả shelters
        if ("SUPER_ADMIN".equals(user.getRole().getName())) return true;

        // User phải thuộc shelter đang thao tác
        return user.getShelter() != null && user.getShelter().getId().equals(shelterId);
    }

    /**
     * Kiểm tra user hiện tại là owner của shelter.
     */
    public boolean isOwnerOfShelter(Long shelterId) {
        if (shelterId == null) return false;
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;

        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return false;

        if ("SUPER_ADMIN".equals(user.getRole().getName())) return true;
        if (!"SHELTER_OWNER".equals(user.getRole().getName())) return false;

        return user.getShelter() != null && user.getShelter().getId().equals(shelterId);
    }

    /**
     * Lấy shelter ID của user hiện tại (null nếu không thuộc shelter nào).
     */
    public Long getCurrentUserShelterId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;

        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null || user.getShelter() == null) return null;

        return user.getShelter().getId();
    }

    /**
     * Lấy user entity hiện tại.
     */
    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        return userRepository.findByUsername(auth.getName()).orElse(null);
    }

    /**
     * Kiểm tra user hiện tại có role cụ thể.
     */
    public boolean hasRole(String roleName) {
        User user = getCurrentUser();
        return user != null && roleName.equals(user.getRole().getName());
    }

    /**
     * Kiểm tra user hiện tại là SUPER_ADMIN.
     */
    public boolean isSuperAdmin() {
        return hasRole("SUPER_ADMIN");
    }
}
