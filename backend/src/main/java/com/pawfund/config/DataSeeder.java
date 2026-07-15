package com.pawfund.config;

import com.pawfund.entity.*;
import com.pawfund.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@Profile("!prod") // Don't run in production
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final ShelterRepository shelterRepository;
    private final AnimalRepository animalRepository;
    private final AnimalImageRepository animalImageRepository;
    private final DonationRepository donationRepository;
    private final RescueRepository rescueRepository;
    private final SystemConfigRepository systemConfigRepository;
    private final PasswordEncoder passwordEncoder;

    private Role getOrCreateRole(String name, String description) {
        return roleRepository.findByName(name).orElseGet(() -> 
            roleRepository.save(Role.builder().name(name).description(description).build())
        );
    }

    @Override
    public void run(String... args) {
        // MIGRATION: Tự động đổi tên các Role cũ (Phase 1) sang chuẩn mới (Phase 2) 
        // để admin cũ vẫn giữ được quyền SUPER_ADMIN mà không cần xóa database.
        roleRepository.findByName("ADMIN").ifPresent(role -> {
            role.setName("SUPER_ADMIN");
            role.setDescription("Quản trị toàn bộ nền tảng");
            roleRepository.save(role);
        });
        roleRepository.findByName("MANAGER").ifPresent(role -> {
            role.setName("SHELTER_OWNER");
            role.setDescription("Chủ trạm cứu hộ");
            roleRepository.save(role);
        });
        roleRepository.findByName("USER").ifPresent(role -> {
            role.setName("ADOPTER");
            role.setDescription("Người dùng bình thường/người nhận nuôi");
            roleRepository.save(role);
        });

        if (userRepository.count() > 0) return;

        // ─── 5 ROLES CHUẨN ────────────────────────────────────────
        Role superAdminRole = getOrCreateRole("SUPER_ADMIN", "Quản trị toàn bộ nền tảng");
        Role shelterOwnerRole = getOrCreateRole("SHELTER_OWNER", "Chủ trạm cứu hộ");
        Role shelterStaffRole = getOrCreateRole("SHELTER_STAFF", "Nhân viên trạm cứu hộ");
        getOrCreateRole("VOLUNTEER", "Tình nguyện viên");
        Role adopterRole = getOrCreateRole("ADOPTER", "Người dùng bình thường/người nhận nuôi");

        // ─── SUPER ADMIN ────────────────────────────────────────
        userRepository.save(User.builder()
                .username("superadmin").email("admin@pawfund.com")
                .password(passwordEncoder.encode("admin123"))
                .fullName("System Admin").role(superAdminRole).active(true).build());

        // ─── SHELTER OWNERS ─────────────────────────────────────
        User owner1 = userRepository.save(User.builder()
                .username("owner_hn").email("owner.hn@pawfund.com")
                .password(passwordEncoder.encode("owner123"))
                .fullName("Chủ Trạm HN").role(shelterOwnerRole).active(true).build());

        User owner2 = userRepository.save(User.builder()
                .username("owner_sg").email("owner.sg@pawfund.com")
                .password(passwordEncoder.encode("owner123"))
                .fullName("Chủ Trạm SG").role(shelterOwnerRole).active(true).build());

        // ─── SHELTERS ───────────────────────────────────────────
        Shelter shelter1 = shelterRepository.save(Shelter.builder()
                .name("Trạm Cứu Hộ PawFund Hà Nội")
                .slug("pawfund-hanoi")
                .address("Cầu Giấy, Hà Nội")
                .phone("0988111222")
                .email("hanoi@pawfund.com")
                .status("ACTIVE")
                .owner(owner1)
                .build());

        Shelter shelter2 = shelterRepository.save(Shelter.builder()
                .name("Nhà Yêu Thương Pet SG")
                .slug("nha-yeu-thuong-sg")
                .address("Quận 1, TP.HCM")
                .phone("0933444555")
                .email("saigon@pawfund.com")
                .status("ACTIVE")
                .owner(owner2)
                .build());

        // Cập nhật shelter_id cho owner
        owner1.setShelter(shelter1);
        userRepository.save(owner1);

        owner2.setShelter(shelter2);
        userRepository.save(owner2);

        // ─── STAFF ──────────────────────────────────────────────
        User staff1 = userRepository.save(User.builder()
                .username("staff_hn").email("staff.hn@pawfund.com")
                .password(passwordEncoder.encode("staff123"))
                .fullName("Nhân Viên HN").role(shelterStaffRole).active(true)
                .shelter(shelter1).build());

        // ─── REGULAR USERS ──────────────────────────────────────
        User adopter = userRepository.save(User.builder()
                .username("user1").email("user1@pawfund.com")
                .password(passwordEncoder.encode("user123"))
                .fullName("Nguyễn Người Nhận Nuôi").phone("0987654321")
                .role(adopterRole).active(true).build());

        // ─── ANIMALS (Shelter 1) ────────────────────────────────
        Animal animal1 = animalRepository.save(Animal.builder()
                .shelter(shelter1)
                .name("Bông").species("DOG").breed("Phốc sóc")
                .ageMonths(8).gender("FEMALE").weight(3.5).color("Trắng")
                .description("Bông là chú chó xinh xắn.")
                .healthStatus("Khỏe mạnh").rescueStatus("RESCUED")
                .vaccinated(true).neutered(false).status("AVAILABLE").adopted(false)
                .rescueDate(LocalDate.now().minusMonths(1))
                .build());
        animalImageRepository.save(AnimalImage.builder().animal(animal1)
                .imageUrl("https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600")
                .isPrimary(true).sortOrder(1).build());

        // ─── ANIMALS (Shelter 2) ────────────────────────────────
        Animal animal2 = animalRepository.save(Animal.builder()
                .shelter(shelter2)
                .name("Miu").species("CAT").breed("Mèo Anh")
                .ageMonths(12).gender("MALE").weight(4.2).color("Xám")
                .description("Miu là chú mèo hiền lành.")
                .healthStatus("Khỏe mạnh").rescueStatus("RESCUED")
                .vaccinated(true).neutered(true).status("AVAILABLE").adopted(false)
                .rescueDate(LocalDate.now().minusMonths(2))
                .build());
        animalImageRepository.save(AnimalImage.builder().animal(animal2)
                .imageUrl("https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600")
                .isPrimary(true).sortOrder(1).build());

        // ─── RESCUES & DONATIONS ────────────────────────────────
        rescueRepository.save(Rescue.builder()
                .shelter(shelter1)
                .animal(animal1).location("Cầu Giấy, HN").reporterName("Trần Văn B")
                .reporterPhone("0911223344").rescuer(staff1)
                .cost(new BigDecimal("500000")).status("COMPLETED")
                .rescueDate(LocalDateTime.now().minusDays(10))
                .build());

        donationRepository.save(Donation.builder()
                .shelter(shelter1)
                .user(adopter).donationType("MONEY")
                .amount(new BigDecimal("500000")).message("Ủng hộ trạm HN!")
                .status("COMPLETED").paymentMethod("BANK_TRANSFER").build());

        // ─── System Configs ──────────────────────────────────────
        systemConfigRepository.save(SystemConfig.builder().configKey("PLATFORM_FEE_PERCENT").configValue("5").description("Phí nền tảng PawFund (%)").build());
        systemConfigRepository.save(SystemConfig.builder().configKey("ANIMAL_CATEGORIES").configValue("[\"Chó\", \"Mèo\", \"Khác\"]").description("Danh mục động vật").build());
        systemConfigRepository.save(SystemConfig.builder().configKey("BANNERS").configValue("[]").description("Danh sách ảnh banner trang chủ").build());

        System.out.println("\n==============================================");
        System.out.println("  ✅ MULTI-TENANT DATA SEEDED SUCCESSFULLY");
        System.out.println("==============================================");
        System.out.println("  Super Admin:  superadmin / admin123");
        System.out.println("  Owner HN:     owner_hn   / owner123 (Shelter 1)");
        System.out.println("  Staff HN:     staff_hn   / staff123 (Shelter 1)");
        System.out.println("  Owner SG:     owner_sg   / owner123 (Shelter 2)");
        System.out.println("  Adopter:      user1      / user123");
        System.out.println("==============================================\n");
    }
}
