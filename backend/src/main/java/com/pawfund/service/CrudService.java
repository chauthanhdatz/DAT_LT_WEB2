package com.pawfund.service;

import com.pawfund.entity.*;
import com.pawfund.dto.DashboardStats;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

/**
 * Service tổng hợp cho các module: Rescue, MedicalRecord, Adoption,
 * Employee, Volunteer, Donation, Event, News, Notification, ActivityLog, Dashboard, User.
 * Tất cả CRUD operations được gộp vào đây để tránh quá nhiều file service.
 */
public interface CrudService {

    // ─── Rescue ─────────────────────────────────
    Rescue createRescue(Rescue rescue);
    Rescue updateRescue(Long id, Rescue rescue);
    Rescue getRescueById(Long id);
    void deleteRescue(Long id);
    Page<Rescue> getAllRescues(Pageable pageable);

    // ─── MedicalRecord ──────────────────────────
    MedicalRecord createMedicalRecord(MedicalRecord record);
    MedicalRecord updateMedicalRecord(Long id, MedicalRecord record);
    MedicalRecord getMedicalRecordById(Long id);
    void deleteMedicalRecord(Long id);
    List<MedicalRecord> getMedicalRecordsByAnimal(Long animalId);
    Page<MedicalRecord> getAllMedicalRecords(Pageable pageable);

    // ─── Adoption ───────────────────────────────
    Adoption createAdoption(Adoption adoption);
    Adoption approveAdoption(Long id);
    Adoption rejectAdoption(Long id, String reason);
    Adoption getAdoptionById(Long id);
    void deleteAdoption(Long id);
    List<Adoption> getAdoptionsByUser(Long userId);
    Page<Adoption> getAllAdoptions(Pageable pageable);

    // ─── Employee ───────────────────────────────
    Employee createEmployee(Employee employee);
    Employee updateEmployee(Long id, Employee employee);
    Employee getEmployeeById(Long id);
    void deleteEmployee(Long id);
    Page<Employee> getAllEmployees(Pageable pageable);

    // ─── Volunteer ──────────────────────────────
    Volunteer createVolunteer(Volunteer volunteer);
    Volunteer updateVolunteer(Long id, Volunteer volunteer);
    Volunteer getVolunteerById(Long id);
    void deleteVolunteer(Long id);
    Page<Volunteer> getAllVolunteers(Pageable pageable);

    // ─── Donation ───────────────────────────────
    Donation createDonation(Donation donation);
    Donation getDonationById(Long id);
    void deleteDonation(Long id);
    List<Donation> getDonationsByUser(Long userId);
    Page<Donation> getAllDonations(Pageable pageable);

    // ─── Event ──────────────────────────────────
    Event createEvent(Event event);
    Event updateEvent(Long id, Event event);
    Event getEventById(Long id);
    void deleteEvent(Long id);
    Page<Event> getAllEvents(Pageable pageable);
    Event registerEvent(Long id);

    // ─── News ───────────────────────────────────
    News createNews(News news);
    News updateNews(Long id, News news);
    News getNewsById(Long id);
    void deleteNews(Long id);
    Page<News> getAllNews(Pageable pageable);
    Page<News> getPublishedNews(Pageable pageable);

    // ─── Notification ───────────────────────────
    Notification createNotification(Notification notification);
    List<Notification> getNotificationsByUser(Long userId);
    void markAsRead(Long notificationId);
    long getUnreadCount(Long userId);

    // ─── ActivityLog ────────────────────────────
    void log(Long userId, String action, String entityType, Long entityId, String details);
    Page<ActivityLog> getAllLogs(Pageable pageable);

    // ─── User Management ────────────────────────
    User getUserById(Long id);
    User updateUser(Long id, User user);
    void deleteUser(Long id);
    Page<User> getAllUsers(Pageable pageable);
    Page<User> searchUsers(String keyword, Pageable pageable);

    // ─── Dashboard ──────────────────────────────
    DashboardStats getDashboardStats();

    // ─── SystemConfig ───────────────────────────
    List<SystemConfig> getAllConfigs();
    SystemConfig getConfigByKey(String key);
    SystemConfig updateConfig(String key, SystemConfig config);
}
