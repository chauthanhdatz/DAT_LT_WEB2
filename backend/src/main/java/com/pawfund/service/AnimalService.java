package com.pawfund.service;

import com.pawfund.dto.AnimalRequest;
import com.pawfund.dto.AnimalResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

/**
 * Service quản lý động vật: CRUD, tìm kiếm, upload ảnh.
 */
public interface AnimalService {
    AnimalResponse create(AnimalRequest request, List<MultipartFile> images);
    AnimalResponse update(Long id, AnimalRequest request);
    AnimalResponse getById(Long id);
    void delete(Long id);
    Page<AnimalResponse> getAll(Pageable pageable);
    Page<AnimalResponse> search(String name, String species, String breed, String status, String gender, Pageable pageable);
    void uploadImages(Long animalId, List<MultipartFile> images);
    void deleteImage(Long imageId);
}
