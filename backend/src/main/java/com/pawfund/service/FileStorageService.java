package com.pawfund.service;

import org.springframework.web.multipart.MultipartFile;

/**
 * Service lưu trữ file (ảnh).
 */
public interface FileStorageService {
    /** Lưu file và trả về URL truy cập */
    String store(MultipartFile file);
    /** Xóa file theo URL */
    void delete(String fileUrl);
}
