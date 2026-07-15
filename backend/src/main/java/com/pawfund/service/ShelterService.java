package com.pawfund.service;

import com.pawfund.dto.ShelterRegistrationRequest;
import com.pawfund.dto.ShelterResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ShelterService {
    ShelterResponse registerShelter(ShelterRegistrationRequest request, Long ownerId);
    ShelterResponse getShelterById(Long id);
    ShelterResponse getShelterBySlug(String slug);
    Page<ShelterResponse> getActiveShelters(Pageable pageable);
    Page<ShelterResponse> getPendingShelters(Pageable pageable);
    
    ShelterResponse approveShelter(Long id);
    ShelterResponse suspendShelter(Long id);
    
    // update mapping/details could go here
}
