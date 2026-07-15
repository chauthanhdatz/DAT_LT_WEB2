package com.pawfund.service;

import com.pawfund.dto.*;

/**
 * Service xác thực: đăng nhập, đăng ký, đổi mật khẩu, refresh token.
 */
public interface AuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    AuthResponse refreshToken(String refreshToken);
    void changePassword(Long userId, ChangePasswordRequest request);
}
