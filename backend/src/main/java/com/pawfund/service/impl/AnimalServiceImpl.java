package com.pawfund.service.impl;

import com.pawfund.dto.AnimalRequest;
import com.pawfund.dto.AnimalResponse;
import com.pawfund.entity.Animal;
import com.pawfund.entity.AnimalImage;
import com.pawfund.exception.ResourceNotFoundException;
import com.pawfund.repository.AnimalImageRepository;
import com.pawfund.repository.AnimalRepository;
import com.pawfund.service.AnimalService;
import com.pawfund.service.FileStorageService;
import com.pawfund.repository.ShelterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation quản lý động vật.
 * Hỗ trợ: CRUD, tìm kiếm đa tiêu chí, upload/xóa ảnh.
 */
@Service
@RequiredArgsConstructor
public class AnimalServiceImpl implements AnimalService {

    private final AnimalRepository animalRepository;
    private final AnimalImageRepository animalImageRepository;
    private final FileStorageService fileStorageService;
    private final ShelterRepository shelterRepository;

    @Override
    @Transactional
    public AnimalResponse create(AnimalRequest request, List<MultipartFile> images) {
        Animal animal = mapToEntity(new Animal(), request);
        if (request.getShelterId() != null) {
            com.pawfund.entity.Shelter shelter = shelterRepository.findById(request.getShelterId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Shelter ID: " + request.getShelterId()));
            animal.setShelter(shelter);
        }
        animal = animalRepository.save(animal);

        // Upload ảnh nếu có
        if (images != null && !images.isEmpty()) {
            saveImages(animal, images);
        }

        return mapToResponse(animal);
    }

    @Override
    @Transactional
    public AnimalResponse update(Long id, AnimalRequest request) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy động vật với ID: " + id));

        mapToEntity(animal, request);
        animal = animalRepository.save(animal);
        return mapToResponse(animal);
    }

    @Override
    public AnimalResponse getById(Long id) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy động vật với ID: " + id));
        return mapToResponse(animal);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy động vật với ID: " + id));
        // Xóa ảnh liên quan
        animalImageRepository.deleteByAnimalId(id);
        animalRepository.delete(animal);
    }

    @Override
    public Page<AnimalResponse> getAll(Pageable pageable) {
        return animalRepository.findAll(pageable).map(this::mapToResponse);
    }

    @Override
    public Page<AnimalResponse> search(String name, String species, String breed,
                                        String status, String gender, Pageable pageable) {
        return animalRepository.search(name, species, breed, status, gender, pageable)
                .map(this::mapToResponse);
    }

    @Override
    @Transactional
    public void uploadImages(Long animalId, List<MultipartFile> images) {
        Animal animal = animalRepository.findById(animalId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy động vật với ID: " + animalId));
        saveImages(animal, images);
    }

    @Override
    @Transactional
    public void deleteImage(Long imageId) {
        AnimalImage image = animalImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy ảnh với ID: " + imageId));
        animalImageRepository.delete(image);
    }

    // ───── Helper methods ─────

    private void saveImages(Animal animal, List<MultipartFile> images) {
        boolean hasPrimary = animalImageRepository.findByAnimalIdAndIsPrimaryTrue(animal.getId()).isPresent();
        int currentCount = (int) animalImageRepository.countByAnimalId(animal.getId());

        for (int i = 0; i < images.size(); i++) {
            String url = fileStorageService.store(images.get(i));
            AnimalImage img = AnimalImage.builder()
                    .animal(animal)
                    .imageUrl(url)
                    .isPrimary(!hasPrimary && i == 0)
                    .sortOrder(currentCount + i)
                    .build();
            animalImageRepository.save(img);
        }
    }

    /** Map request DTO → entity */
    private Animal mapToEntity(Animal animal, AnimalRequest req) {
        animal.setName(req.getName());
        animal.setSpecies(req.getSpecies());
        animal.setBreed(req.getBreed());
        animal.setAgeMonths(req.getAgeMonths());
        animal.setGender(req.getGender());
        animal.setWeight(req.getWeight());
        animal.setColor(req.getColor());
        animal.setHealthStatus(req.getHealthStatus());
        animal.setRescueStatus(req.getRescueStatus());
        animal.setDescription(req.getDescription());
        animal.setRescueDate(req.getRescueDate());
        if (req.getAdopted() != null) animal.setAdopted(req.getAdopted());
        if (req.getStatus() != null) animal.setStatus(req.getStatus());
        if (req.getVaccinated() != null) animal.setVaccinated(req.getVaccinated());
        if (req.getNeutered() != null) animal.setNeutered(req.getNeutered());
        return animal;
    }

    /** Map entity → response DTO */
    private AnimalResponse mapToResponse(Animal animal) {
        List<AnimalImage> images = animalImageRepository.findByAnimalIdOrderBySortOrderAsc(animal.getId());

        List<AnimalResponse.ImageDto> imageDtos = images.stream()
                .map(img -> AnimalResponse.ImageDto.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .isPrimary(img.getIsPrimary())
                        .sortOrder(img.getSortOrder())
                        .build())
                .collect(Collectors.toList());

        String primaryImage = images.stream()
                .filter(AnimalImage::getIsPrimary)
                .map(AnimalImage::getImageUrl)
                .findFirst()
                .orElse(images.isEmpty() ? null : images.get(0).getImageUrl());

        return AnimalResponse.builder()
                .id(animal.getId())
                .name(animal.getName())
                .species(animal.getSpecies())
                .breed(animal.getBreed())
                .ageMonths(animal.getAgeMonths())
                .gender(animal.getGender())
                .weight(animal.getWeight())
                .color(animal.getColor())
                .healthStatus(animal.getHealthStatus())
                .rescueStatus(animal.getRescueStatus())
                .adopted(animal.getAdopted())
                .description(animal.getDescription())
                .rescueDate(animal.getRescueDate())
                .status(animal.getStatus())
                .vaccinated(animal.getVaccinated())
                .neutered(animal.getNeutered())
                .images(imageDtos)
                .primaryImage(primaryImage)
                .createdAt(animal.getCreatedAt())
                .build();
    }
}
