package com.pawfund.service.impl;

import com.pawfund.dto.DashboardStats;
import com.pawfund.entity.*;
import com.pawfund.exception.ResourceNotFoundException;
import com.pawfund.repository.*;
import com.pawfund.service.CrudService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Implementation tổng hợp CRUD cho tất cả module.
 * Mỗi phần được đánh dấu rõ ràng bằng comment section.
 */
@Service
@RequiredArgsConstructor
public class CrudServiceImpl implements CrudService {

    private final RescueRepository rescueRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final AdoptionRepository adoptionRepository;
    private final EmployeeRepository employeeRepository;
    private final VolunteerRepository volunteerRepository;
    private final DonationRepository donationRepository;
    private final EventRepository eventRepository;
    private final NewsRepository newsRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final AnimalRepository animalRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final ShelterRepository shelterRepository;
    private final com.pawfund.config.ShelterSecurityService shelterSecurity;

    private Shelter getCurrentShelter() {
        Long shelterId = shelterSecurity.getCurrentUserShelterId();
        if (shelterId == null) {
            if (shelterSecurity.isSuperAdmin()) {
                // Fallback for SUPER_ADMIN so they can create entities without explicitly
                // selecting a shelter
                return shelterRepository.findAll().stream().findFirst()
                        .orElseThrow(
                                () -> new IllegalArgumentException("Hệ thống chưa có trạm cứu hộ nào để gán dữ liệu"));
            }
            throw new IllegalArgumentException("Người dùng chưa được phân bổ vào trạm cứu hộ nào");
        }
        return shelterRepository.findById(shelterId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ"));
    }

    private void verifyShelterOwnership(Shelter shelter) {
        if (!shelterSecurity.isSuperAdmin()
                && (shelter == null || !shelter.getId().equals(shelterSecurity.getCurrentUserShelterId()))) {
            throw new com.pawfund.exception.ForbiddenShelterAccessException();
        }
    }

    // ═══════════════════════════════════════════════════════
    // RESCUE
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Rescue createRescue(Rescue rescue) {
        if (rescue.getShelter() == null) {
            Long shelterId = shelterSecurity.getCurrentUserShelterId();
            if (shelterId != null || shelterSecurity.isSuperAdmin()) {
                rescue.setShelter(getCurrentShelter());
            } else {
                Shelter defaultShelter = shelterRepository.findById(1L)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy trạm cứu hộ mặc định"));
                rescue.setShelter(defaultShelter);
            }
        }
        return rescueRepository.save(rescue);
    }

    @Override
    @Transactional
    public Rescue updateRescue(Long id, Rescue rescue) {
        Rescue existing = rescueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cứu hộ ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setLocation(rescue.getLocation());
        existing.setReporterName(rescue.getReporterName());
        existing.setReporterPhone(rescue.getReporterPhone());
        existing.setRescuer(rescue.getRescuer());
        existing.setCost(rescue.getCost());
        existing.setNote(rescue.getNote());
        existing.setStatus(rescue.getStatus());
        existing.setRescueDate(rescue.getRescueDate());
        return rescueRepository.save(existing);
    }

    @Override
    public Rescue getRescueById(Long id) {
        return rescueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cứu hộ ID: " + id));
    }

    @Override
    public void deleteRescue(Long id) {
        Rescue existing = rescueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cứu hộ ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        rescueRepository.deleteById(id);
    }

    @Override
    public Page<Rescue> getAllRescues(Pageable pageable) {
        return rescueRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // MEDICAL RECORD
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public MedicalRecord createMedicalRecord(MedicalRecord record) {
        if (record.getShelter() == null) {
            record.setShelter(getCurrentShelter());
        }
        return medicalRecordRepository.save(record);
    }

    @Override
    @Transactional
    public MedicalRecord updateMedicalRecord(Long id, MedicalRecord record) {
        MedicalRecord existing = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ y tế ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setRecordType(record.getRecordType());
        existing.setDiagnosis(record.getDiagnosis());
        existing.setTreatment(record.getTreatment());
        existing.setMedication(record.getMedication());
        existing.setDoctorName(record.getDoctorName());
        existing.setNote(record.getNote());
        existing.setRecordDate(record.getRecordDate());
        existing.setNextAppointment(record.getNextAppointment());
        existing.setCost(record.getCost());
        return medicalRecordRepository.save(existing);
    }

    @Override
    public MedicalRecord getMedicalRecordById(Long id) {
        return medicalRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ y tế ID: " + id));
    }

    @Override
    public void deleteMedicalRecord(Long id) {
        MedicalRecord existing = medicalRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hồ sơ y tế ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        medicalRecordRepository.deleteById(id);
    }

    @Override
    public List<MedicalRecord> getMedicalRecordsByAnimal(Long animalId) {
        return medicalRecordRepository.findByAnimalIdOrderByRecordDateDesc(animalId);
    }

    @Override
    public Page<MedicalRecord> getAllMedicalRecords(Pageable pageable) {
        return medicalRecordRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // ADOPTION
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Adoption createAdoption(Adoption adoption) {
        // Load animal from DB to get its shelter
        Animal animal = animalRepository.findById(adoption.getAnimal().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy động vật ID: " + adoption.getAnimal().getId()));
        
        // Assign shelter from animal (adopter users don't belong to any shelter)
        if (adoption.getShelter() == null) {
            adoption.setShelter(animal.getShelter());
        }
        
        // Load user from DB to ensure it exists
        User user = userRepository.findById(adoption.getUser().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        adoption.setUser(user);
        adoption.setAnimal(animal);
        
        // Kiểm tra đã có đơn pending chưa
        boolean exists = adoptionRepository.existsByAnimalIdAndUserIdAndStatusIn(
                animal.getId(), user.getId(),
                List.of("PENDING", "APPROVED", "SUBMITTED", "UNDER_REVIEW"));
        if (exists) {
            throw new IllegalArgumentException("Bạn đã có đơn đăng ký nhận nuôi cho động vật này");
        }
        return adoptionRepository.save(adoption);
    }

    @Override
    @Transactional
    public Adoption approveAdoption(Long id) {
        Adoption adoption = adoptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn nhận nuôi ID: " + id));
        verifyShelterOwnership(adoption.getShelter());
        adoption.setStatus("APPROVED");
        
        // Cập nhật trạng thái động vật thành đã nhận nuôi
        Animal animal = adoption.getAnimal();
        animal.setAdopted(true);
        animal.setStatus("ADOPTED");
        animalRepository.save(animal);
        
        return adoptionRepository.save(adoption);
    }

    @Override
    @Transactional
    public Adoption rejectAdoption(Long id, String reason) {
        Adoption adoption = adoptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn nhận nuôi ID: " + id));
        verifyShelterOwnership(adoption.getShelter());
        adoption.setStatus("REJECTED");
        adoption.setRejectReason(reason);
        return adoptionRepository.save(adoption);
    }

    @Override
    public Adoption getAdoptionById(Long id) {
        return adoptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn nhận nuôi ID: " + id));
    }

    @Override
    public void deleteAdoption(Long id) {
        Adoption existing = adoptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn nhận nuôi ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        adoptionRepository.deleteById(id);
    }

    @Override
    public List<Adoption> getAdoptionsByUser(Long userId) {
        return adoptionRepository.findByUserId(userId);
    }

    @Override
    public Page<Adoption> getAllAdoptions(Pageable pageable) {
        return adoptionRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // EMPLOYEE
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Employee createEmployee(Employee employee) {
        if (employee.getShelter() == null) {
            employee.setShelter(getCurrentShelter());
        }
        return employeeRepository.save(employee);
    }

    @Override
    @Transactional
    public Employee updateEmployee(Long id, Employee employee) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setPosition(employee.getPosition());
        existing.setDepartment(employee.getDepartment());
        existing.setHireDate(employee.getHireDate());
        existing.setSalary(employee.getSalary());
        existing.setActive(employee.getActive());
        existing.setNote(employee.getNote());
        return employeeRepository.save(existing);
    }

    @Override
    public Employee getEmployeeById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên ID: " + id));
    }

    @Override
    public void deleteEmployee(Long id) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhân viên ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        employeeRepository.deleteById(id);
    }

    @Override
    public Page<Employee> getAllEmployees(Pageable pageable) {
        return employeeRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // VOLUNTEER
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Volunteer createVolunteer(Volunteer volunteer) {
        if (volunteer.getShelter() == null) {
            volunteer.setShelter(getCurrentShelter());
        }
        return volunteerRepository.save(volunteer);
    }

    @Override
    @Transactional
    public Volunteer updateVolunteer(Long id, Volunteer volunteer) {
        Volunteer existing = volunteerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tình nguyện viên ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setSkills(volunteer.getSkills());
        existing.setAvailability(volunteer.getAvailability());
        existing.setStatus(volunteer.getStatus());
        existing.setNote(volunteer.getNote());
        existing.setJoinDate(volunteer.getJoinDate());
        return volunteerRepository.save(existing);
    }

    @Override
    public Volunteer getVolunteerById(Long id) {
        return volunteerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tình nguyện viên ID: " + id));
    }

    @Override
    public void deleteVolunteer(Long id) {
        Volunteer existing = volunteerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tình nguyện viên ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        volunteerRepository.deleteById(id);
    }

    @Override
    public Page<Volunteer> getAllVolunteers(Pageable pageable) {
        return volunteerRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // DONATION
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Donation createDonation(Donation donation) {
        if (donation.getShelter() == null) {
            // For donation, user provides shelter. If they don't, default it.
            try {
                donation.setShelter(getCurrentShelter());
            } catch (Exception e) {
                // Ignore if public donation and no shelter could be resolved
            }
        }
        return donationRepository.save(donation);
    }

    @Override
    public Donation getDonationById(Long id) {
        return donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy quyên góp ID: " + id));
    }

    @Override
    public void deleteDonation(Long id) {
        Donation existing = donationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy quyên góp ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        donationRepository.deleteById(id);
    }

    @Override
    public List<Donation> getDonationsByUser(Long userId) {
        return donationRepository.findByUserId(userId);
    }

    @Override
    public Page<Donation> getAllDonations(Pageable pageable) {
        return donationRepository.findAll(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // EVENT
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public Event createEvent(Event event) {
        if (event.getShelter() == null) {
            event.setShelter(getCurrentShelter());
        }
        return eventRepository.save(event);
    }

    @Override
    @Transactional
    public Event updateEvent(Long id, Event event) {
        Event existing = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setTitle(event.getTitle());
        existing.setDescription(event.getDescription());
        existing.setImageUrl(event.getImageUrl());
        existing.setLocation(event.getLocation());
        existing.setStartDate(event.getStartDate());
        existing.setEndDate(event.getEndDate());
        existing.setMaxParticipants(event.getMaxParticipants());
        existing.setStatus(event.getStatus());
        return eventRepository.save(existing);
    }

    @Override
    public Event getEventById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện ID: " + id));
    }

    @Override
    public void deleteEvent(Long id) {
        Event existing = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        eventRepository.deleteById(id);
    }

    @Override
    public Page<Event> getAllEvents(Pageable pageable) {
        return eventRepository.findAll(pageable);
    }

    @Override
    @Transactional
    public Event registerEvent(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện ID: " + id));
        if (event.getMaxParticipants() != null && event.getCurrentParticipants() != null && event.getCurrentParticipants() >= event.getMaxParticipants()) {
            throw new IllegalArgumentException("Sự kiện đã đủ số lượng tham gia");
        }
        event.setCurrentParticipants((event.getCurrentParticipants() == null ? 0 : event.getCurrentParticipants()) + 1);
        return eventRepository.save(event);
    }

    // ═══════════════════════════════════════════════════════
    // NEWS
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public News createNews(News news) {
        if (news.getShelter() == null) {
            news.setShelter(getCurrentShelter());
        }
        if (news.getPublished() != null && news.getPublished()) {
            news.setPublishedAt(LocalDateTime.now());
        }
        return newsRepository.save(news);
    }

    @Override
    @Transactional
    public News updateNews(Long id, News news) {
        News existing = newsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tức ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        existing.setTitle(news.getTitle());
        existing.setContent(news.getContent());
        existing.setImageUrl(news.getImageUrl());
        existing.setSummary(news.getSummary());
        if (news.getPublished() != null && news.getPublished() && !existing.getPublished()) {
            existing.setPublishedAt(LocalDateTime.now());
        }
        existing.setPublished(news.getPublished());
        return newsRepository.save(existing);
    }

    @Override
    public News getNewsById(Long id) {
        return newsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tức ID: " + id));
    }

    @Override
    public void deleteNews(Long id) {
        News existing = newsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tin tức ID: " + id));
        verifyShelterOwnership(existing.getShelter());
        newsRepository.deleteById(id);
    }

    @Override
    public Page<News> getAllNews(Pageable pageable) {
        return newsRepository.findAll(pageable);
    }

    @Override
    public Page<News> getPublishedNews(Pageable pageable) {
        return newsRepository.findByPublishedTrue(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // NOTIFICATION
    // ═══════════════════════════════════════════════════════

    @Override
    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    @Override
    public List<Notification> getNotificationsByUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông báo ID: " + notificationId));
        n.setIsRead(true);
        notificationRepository.save(n);
    }

    @Override
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    // ═══════════════════════════════════════════════════════
    // ACTIVITY LOG
    // ═══════════════════════════════════════════════════════

    @Override
    public void log(Long userId, String action, String entityType, Long entityId, String details) {
        User user = userId != null ? userRepository.findById(userId).orElse(null) : null;
        ActivityLog log = ActivityLog.builder()
                .user(user)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();
        activityLogRepository.save(log);
    }

    @Override
    public Page<ActivityLog> getAllLogs(Pageable pageable) {
        return activityLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    // ═══════════════════════════════════════════════════════
    // USER MANAGEMENT
    // ═══════════════════════════════════════════════════════

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng ID: " + id));
    }

    @Override
    @Transactional
    public User updateUser(Long id, User user) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng ID: " + id));
        if (user.getFullName() != null)
            existing.setFullName(user.getFullName());
        if (user.getPhone() != null)
            existing.setPhone(user.getPhone());
        if (user.getAddress() != null)
            existing.setAddress(user.getAddress());
        if (user.getAvatarUrl() != null)
            existing.setAvatarUrl(user.getAvatarUrl());
        if (user.getActive() != null)
            existing.setActive(user.getActive());
        if (user.getRole() != null)
            existing.setRole(user.getRole());
        return userRepository.save(existing);
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id))
            throw new ResourceNotFoundException("Không tìm thấy người dùng ID: " + id);
        userRepository.deleteById(id);
    }

    @Override
    public Page<User> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    @Override
    public Page<User> searchUsers(String keyword, Pageable pageable) {
        return userRepository.search(keyword, pageable);
    }

    // ═══════════════════════════════════════════════════════
    // DASHBOARD STATS
    // ═══════════════════════════════════════════════════════

    @Override
    public DashboardStats getDashboardStats() {
        return DashboardStats.builder()
                .totalAnimals(animalRepository.count())
                .adoptedAnimals(animalRepository.countByAdopted(true))
                .inTreatmentAnimals(animalRepository.countByStatus("IN_TREATMENT"))
                .rescuingAnimals(animalRepository.countByStatus("RESCUING"))
                .availableAnimals(animalRepository.countByStatus("AVAILABLE"))
                .pendingAdoptions(adoptionRepository.countByStatus("PENDING"))
                .completedAdoptions(adoptionRepository.countByStatus("COMPLETED"))
                .totalDonations(donationRepository.count())
                .totalDonationAmount(donationRepository.getTotalDonationAmount())
                .totalUsers(userRepository.count())
                .totalEmployees(employeeRepository.count())
                .totalVolunteers(volunteerRepository.count())
                .totalEvents(eventRepository.count())
                .totalNews(newsRepository.count())
                .build();
    }

    // ═══════════════════════════════════════════════════════
    // SYSTEM CONFIG
    // ═══════════════════════════════════════════════════════

    @Override
    public List<SystemConfig> getAllConfigs() {
        return systemConfigRepository.findAll();
    }

    @Override
    public SystemConfig getConfigByKey(String key) {
        return systemConfigRepository.findByConfigKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cấu hình với key: " + key));
    }

    @Override
    @Transactional
    public SystemConfig updateConfig(String key, SystemConfig config) {
        SystemConfig existing = systemConfigRepository.findByConfigKey(key).orElse(null);
        if (existing == null) {
            // Create if not exists
            config.setConfigKey(key);
            return systemConfigRepository.save(config);
        }
        existing.setConfigValue(config.getConfigValue());
        if (config.getDescription() != null) {
            existing.setDescription(config.getDescription());
        }
        return systemConfigRepository.save(existing);
    }
}
