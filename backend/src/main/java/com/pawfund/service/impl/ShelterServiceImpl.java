package com.pawfund.service.impl;

import com.pawfund.dto.ShelterRegistrationRequest;
import com.pawfund.dto.ShelterResponse;
import com.pawfund.entity.Role;
import com.pawfund.entity.Shelter;
import com.pawfund.entity.User;
import com.pawfund.exception.ResourceNotFoundException;
import com.pawfund.repository.RoleRepository;
import com.pawfund.repository.ShelterRepository;
import com.pawfund.repository.UserRepository;
import com.pawfund.service.ShelterService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ShelterServiceImpl implements ShelterService {

    private final ShelterRepository shelterRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    @Override
    @Transactional
    public ShelterResponse registerShelter(ShelterRegistrationRequest request, Long ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy user"));

        if (shelterRepository.existsByOwnerId(ownerId)) {
            throw new IllegalArgumentException("User này đã đăng ký một trạm cứu hộ");
        }

        String slug = generateSlug(request.getName());
        
        Shelter shelter = Shelter.builder()
                .name(request.getName())
                .slug(slug)
                .address(request.getAddress())
                .phone(request.getPhone())
                .email(request.getEmail())
                .description(request.getDescription())
                .owner(owner)
                .status("PENDING_APPROVAL")
                .build();

        shelter = shelterRepository.save(shelter);

        // Update user to be linked to this shelter
        owner.setShelter(shelter);
        userRepository.save(owner);

        return mapToResponse(shelter);
    }

    @Override
    public ShelterResponse getShelterById(Long id) {
        return shelterRepository.findById(id)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ"));
    }

    @Override
    public ShelterResponse getShelterBySlug(String slug) {
        return shelterRepository.findBySlug(slug)
                .map(this::mapToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ"));
    }

    @Override
    public Page<ShelterResponse> getActiveShelters(Pageable pageable) {
        return shelterRepository.findByStatus("ACTIVE", pageable).map(this::mapToResponse);
    }

    @Override
    public Page<ShelterResponse> getPendingShelters(Pageable pageable) {
        return shelterRepository.findByStatus("PENDING_APPROVAL", pageable).map(this::mapToResponse);
    }

    @Override
    @Transactional
    public ShelterResponse approveShelter(Long id) {
        Shelter shelter = shelterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ"));

        if (!"PENDING_APPROVAL".equals(shelter.getStatus())) {
            throw new IllegalStateException("Trạm không ở trạng thái chờ duyệt");
        }

        shelter.setStatus("ACTIVE");
        shelter = shelterRepository.save(shelter);

        // Nâng cấp quyền owner thành SHELTER_OWNER
        User owner = shelter.getOwner();
        if (owner != null) {
            Role ownerRole = roleRepository.findByName("SHELTER_OWNER")
                    .orElseThrow(() -> new ResourceNotFoundException("Role SHELTER_OWNER không tồn tại"));
            owner.setRole(ownerRole);
            userRepository.save(owner);
        }

        return mapToResponse(shelter);
    }

    @Override
    @Transactional
    public ShelterResponse suspendShelter(Long id) {
        Shelter shelter = shelterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ"));

        shelter.setStatus("SUSPENDED");
        return mapToResponse(shelterRepository.save(shelter));
    }

    private ShelterResponse mapToResponse(Shelter shelter) {
        return ShelterResponse.builder()
                .id(shelter.getId())
                .name(shelter.getName())
                .slug(shelter.getSlug())
                .description(shelter.getDescription())
                .address(shelter.getAddress())
                .phone(shelter.getPhone())
                .email(shelter.getEmail())
                .taxCode(shelter.getTaxCode())
                .licenseNumber(shelter.getLicenseNumber())
                .licenseFileUrl(shelter.getLicenseFileUrl())
                .status(shelter.getStatus())
                .bankName(shelter.getBankName())
                .bankAccount(shelter.getBankAccount())
                .bankOwner(shelter.getBankOwner())
                .logoUrl(shelter.getLogoUrl())
                .ownerId(shelter.getOwner() != null ? shelter.getOwner().getId() : null)
                .createdAt(shelter.getCreatedAt())
                .build();
    }

    private String generateSlug(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        String slug = pattern.matcher(normalized).replaceAll("").toLowerCase();
        slug = slug.replaceAll("đ", "d");
        slug = slug.replaceAll("[^a-z0-9\\s-]", "");
        slug = slug.replaceAll("\\s+", "-");
        slug = slug.replaceAll("-+", "-");
        
        // Add timestamp to ensure uniqueness
        return slug + "-" + System.currentTimeMillis();
    }
}
