package com.ahmed.creditrisk.config;

import com.ahmed.creditrisk.entity.AccountType;
import com.ahmed.creditrisk.entity.BankAccount;
import com.ahmed.creditrisk.entity.LoanApplication;
import com.ahmed.creditrisk.entity.LoanPurpose;
import com.ahmed.creditrisk.entity.TransactionType;
import com.ahmed.creditrisk.entity.User;
import com.ahmed.creditrisk.entity.Vehicle;
import com.ahmed.creditrisk.entity.Card;
import com.ahmed.creditrisk.repository.BankAccountRepository;
import com.ahmed.creditrisk.repository.CardRepository;
import com.ahmed.creditrisk.repository.LoanApplicationRepository;
import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.repository.VehicleRepository;
import com.ahmed.creditrisk.service.LoanApprovalService;
import com.ahmed.creditrisk.service.TransactionService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

@Component
public class DemoDataInitializer implements CommandLineRunner {

        private final UserRepository userRepository;
        private final BankAccountRepository bankAccountRepository;
        private final LoanApplicationRepository loanApplicationRepository;
        private final LoanApprovalService loanApprovalService;
        private final TransactionService transactionService;
        private final PasswordEncoder passwordEncoder;
        private final VehicleRepository vehicleRepository;
        private final CardRepository cardRepository;

        public DemoDataInitializer(UserRepository userRepository, BankAccountRepository bankAccountRepository,
                        LoanApplicationRepository loanApplicationRepository,
                        LoanApprovalService loanApprovalService, TransactionService transactionService,
                        PasswordEncoder passwordEncoder, VehicleRepository vehicleRepository,
                        CardRepository cardRepository) {
                this.userRepository = userRepository;
                this.bankAccountRepository = bankAccountRepository;
                this.loanApplicationRepository = loanApplicationRepository;
                this.loanApprovalService = loanApprovalService;
                this.transactionService = transactionService;
                this.passwordEncoder = passwordEncoder;
                this.vehicleRepository = vehicleRepository;
                this.cardRepository = cardRepository;
        }

        @Override
        public void run(String... args) {
        synchronizeDemoClientCredentials();

        if (userRepository.count() == 0) {
                // Create primary admin account
                @SuppressWarnings("unused")
                User admin = userRepository.save(new User("admin", "abelhassen234@gmail.com", "ADMIN", "ADMIN001",
                                passwordEncoder.encode("ahmed")));
                admin.setEmailVerified(true);
                userRepository.save(admin);

                User ahmed = userRepository.save(new User("Ahmed Ben Ali", "belhassenahmed4@gmail.com", "CLIENT", "AA123456",
                                passwordEncoder.encode("belhassen")));
                ahmed.setEmailVerified(true);
                userRepository.save(ahmed);
                User sara = userRepository.save(new User("Sara Nouri", "sara@bankdemo.com", "CLIENT", "BB654321",
                                passwordEncoder.encode("sara123")));
                sara.setEmailVerified(true);
                userRepository.save(sara);

                BankAccount ahmedAccount = bankAccountRepository.save(
                                new BankAccount("ACC-DEMO-01", AccountType.SAVINGS, new BigDecimal("25000.00"), ahmed));
                BankAccount saraAccount = bankAccountRepository.save(
                                new BankAccount("ACC-DEMO-02", AccountType.CURRENT, new BigDecimal("7000.00"), sara));

                cardRepository.save(new Card("**** **** **** 4242", "Visa Infinite", LocalDate.now().plusYears(3),
                                ahmedAccount));
                cardRepository.save(new Card("**** **** **** 1881", "Mastercard World", LocalDate.now().plusYears(4),
                                saraAccount));

                @SuppressWarnings("null")
                LoanApplication ahmedLoan = loanApprovalService.evaluate(
                                ahmed, new BigDecimal("40000.00"), 24, 12000.0,
                                LoanPurpose.CAR, 34, "Senior software engineer", 6, new BigDecimal("9000.00"));
                @SuppressWarnings("null")
                LoanApplication saraLoan = loanApprovalService.evaluate(
                                sara, new BigDecimal("90000.00"), 60, 3500.0,
                                LoanPurpose.HOUSE, 29, "Freelance designer", 2, new BigDecimal("6000.00"));
                loanApplicationRepository.save(ahmedLoan);
                loanApplicationRepository.save(saraLoan);

                transactionService.createTransaction(
                                ahmedAccount.getId(), TransactionType.DEPOSIT, new BigDecimal("1500.00"), "Salary",
                                true);
                transactionService.createTransaction(
                                ahmedAccount.getId(), TransactionType.TRANSFER, new BigDecimal("15000.00"),
                                "Trusted Investment Desk", true);
                transactionService.createTransaction(
                                saraAccount.getId(), TransactionType.WITHDRAWAL, new BigDecimal("500.00"), "ATM", true);
        }

        if (vehicleRepository.count() == 0) {
                System.out.println("No vehicles found. Starting automatic seeding...");
                seedVehicle("Electric", "Tesla", "Model 3", "Long Range", "Electric", "Single speed", "42900.00",
                                "210.00", "24500.00", "IN_STOCK", "tesla_model_3_2026.jpg");
                seedVehicle("Electric", "Tesla", "Model Y", "Long Range AWD", "Electric", "Single speed", "53900.00",
                                "240.00", "32500.00", "IN_STOCK", "tesla_model_y_2026.jpg");
                seedVehicle("Electric", "Tesla", "Model S", "Plaid", "Electric", "Single speed", "109900.00",
                                "320.00", "52500.00", "LIMITED", "tesla_model_s_2026.jpg");

                seedVehicle("Compact", "Toyota", "Yaris", "Hybrid Dynamic", "Hybrid", "Automatic", "24500.00",
                                "160.00", "10250.00", "IN_STOCK", "toyota_yaris_2026.jpg");
                seedVehicle("Sedan", "Toyota", "Corolla", "Hybrid Active", "Hybrid", "Automatic", "29200.00",
                                "195.00", "13500.00", "IN_STOCK", "toyota_corolla_2026.jpg");
                seedVehicle("SUV", "Toyota", "RAV4", "Hybrid Dynamic", "Hybrid", "Automatic", "42600.00",
                                "240.00", "17750.00", "IN_STOCK", "toyota_rav4_2026.jpg");
                seedVehicle("Sedan", "Toyota", "Camry", "Hybrid Executive", "Hybrid", "Automatic", "39800.00",
                                "210.00", "14250.00", "IN_STOCK", "toyota_corolla_hybrid_2026.jpg");
                seedVehicle("SUV", "Toyota", "C-HR", "XLE Premium", "Hybrid", "Automatic", "32000.00",
                                "220.00", "16000.00", "LIMITED", "toyota_c_hr_2026.jpg");
                seedVehicle("SUV", "Toyota", "Land Cruiser", "VX", "Hybrid", "Automatic", "89000.00",
                                "340.00", "44500.00", "LIMITED", "toyota_land_cruiser_2026.jpg");
                seedVehicle("SUV", "Toyota", "Land Cruiser 79", "Single Cabin", "Diesel", "Manual", "76000.00",
                                "290.00", "38000.00", "LIMITED", "toyota_land_cruiser_79_2026.jpg");
                seedVehicle("Pickup", "Toyota", "Hilux", "Double Cab 4x4", "Diesel", "Manual", "35500.00",
                                "225.00", "17750.00", "IN_STOCK", "toyota_hilux_2026.jpg");

                seedVehicle("Luxury Sedan", "Mercedes-Benz", "C-Class", "C200 AMG", "Hybrid", "Automatic", "58500.00",
                                "260.00", "29250.00", "IN_STOCK", "mercedes_benz_c_class_2026.jpg");
                seedVehicle("Luxury Sedan", "Mercedes-Benz", "E-Class", "E200 Exclusive", "Hybrid", "Automatic", "72500.00",
                                "320.00", "37500.00", "LIMITED", "mercedes_benz_e_class_2026.jpg");
                seedVehicle("SUV", "Mercedes-Benz", "GLC", "GLC 200 4MATIC", "Hybrid", "Automatic", "68200.00",
                                "290.00", "32500.00", "IN_STOCK", "mercedes_benz_glc_2026.jpg");
                seedVehicle("Compact", "Mercedes-Benz", "A-Class", "A200 AMG Line", "Hybrid", "Automatic", "44200.00",
                                "215.00", "19000.00", "IN_STOCK", "mercedes_benz_a_class_2026.jpg");

                seedVehicle("SUV", "BMW", "X1", "sDrive18i", "Gasoline", "Automatic", "45200.00",
                                "245.00", "24000.00", "IN_STOCK", "bmw_x1_2026.jpg");
                seedVehicle("SUV", "BMW", "X5", "xDrive40i", "Hybrid", "Automatic", "82500.00",
                                "345.00", "42000.00", "LIMITED", "bmw_x5_2026.jpg");
                seedVehicle("Sedan", "BMW", "118i", "Advantage", "Gasoline", "Automatic", "36500.00",
                                "240.00", "22500.00", "IN_STOCK", "bmw_1_series_2026.jpg");
                seedVehicle("Sedan", "BMW", "320i", "Sport Line", "Gasoline", "Automatic", "49500.00",
                                "315.00", "36000.00", "LIMITED", "bmw_3_series_2026.jpg");

                seedVehicle("Luxury Sedan", "Audi", "A3", "Sportback", "Gasoline", "Automatic", "38200.00",
                                "225.00", "21000.00", "IN_STOCK", "audi_a3_2026.jpg");
                seedVehicle("Sedan", "Audi", "A4", "Advanced", "Gasoline", "Automatic", "47200.00",
                                "260.00", "26000.00", "IN_STOCK", "audi_a4_2026.jpg");
                seedVehicle("SUV", "Audi", "Q3", "35 TFSI", "Gasoline", "Automatic", "43500.00",
                                "245.00", "24000.00", "IN_STOCK", "audi_q3_2026.jpg");
                seedVehicle("SUV", "Audi", "Q5", "40 TFSI quattro", "Gasoline", "Automatic", "59800.00",
                                "285.00", "31000.00", "IN_STOCK", "audi_q5_2026.jpg");

                seedVehicle("Sedan", "Skoda", "Fabia", "Style", "Gasoline", "Manual", "18500.00",
                                "150.00", "9250.00", "IN_STOCK", "skoda_fabia_2026.jpg");
                seedVehicle("Sedan", "Skoda", "Octavia", "RS", "Gasoline", "Automatic", "32000.00",
                                "210.00", "16000.00", "IN_STOCK", "skoda_octavia_2026.jpg");
                seedVehicle("SUV", "Skoda", "Karoq", "4x4", "Diesel", "Automatic", "38000.00",
                                "230.00", "19000.00", "IN_STOCK", "skoda_karoq_2026.jpg");

                seedVehicle("Sedan", "Mazda", "3", "2.5 S", "Gasoline", "Automatic", "28500.00",
                                "195.00", "14250.00", "IN_STOCK", "mazda_3_2026.jpg");

                seedVehicle("Sedan", "Volkswagen", "Polo", "Life", "Gasoline", "Automatic", "23800.00",
                                "225.00", "19000.00", "IN_STOCK", "volkswagen_polo_2026.jpg");
                seedVehicle("Sedan", "Volkswagen", "Golf", "Life", "Gasoline", "Automatic", "31500.00",
                                "225.00", "19000.00", "LIMITED", "volkswagen_golf_2026.jpg");
                seedVehicle("SUV", "Volkswagen", "Tiguan", "Life Plus", "Gasoline", "Automatic", "43200.00",
                                "230.00", "19250.00", "IN_STOCK", "volkswagen_passat_2026.jpg");
                seedVehicle("SUV", "Volkswagen", "Touareg", "Elegance", "Gasoline", "Automatic", "72500.00",
                                "230.00", "19250.00", "IN_STOCK", "volkswagen_touareg_2026.jpg");

                seedVehicle("SUV", "Kia", "Sportage", "EX", "Gasoline", "Automatic", "32000.00",
                                "215.00", "16000.00", "IN_STOCK", "kia_sportage_2026.jpg");

                seedVehicle("SUV", "Nissan", "Qashqai", "1.6 DIG-T", "Gasoline", "Automatic", "28000.00",
                                "190.00", "14000.00", "IN_STOCK", "nissan_qashqai_2026.jpg");

                seedVehicle("Sedan", "Hyundai", "Tucson", "GLS", "Gasoline", "Automatic", "28500.00",
                                "200.00", "14250.00", "IN_STOCK", "hyundai_tucson_2026.jpg");

                seedVehicle("Compact", "Peugeot", "208", "Allure", "Gasoline", "Automatic", "24900.00",
                                "170.00", "11000.00", "IN_STOCK", "peugeot_208_2026.jpg");
                seedVehicle("Compact", "Peugeot", "308", "Allure Pack", "Gasoline", "Automatic", "33800.00",
                                "170.00", "11000.00", "IN_STOCK", "peugeot_308_2026.jpg");
                seedVehicle("SUV", "Peugeot", "3008", "Allure", "Gasoline", "Automatic", "39200.00",
                                "170.00", "11000.00", "IN_STOCK", "peugeot_3008_2026.jpg");
                seedVehicle("SUV", "Peugeot", "5008", "Allure", "Gasoline", "Automatic", "43800.00",
                                "170.00", "11000.00", "IN_STOCK", "peugeot_5008_2026.jpg");

                seedVehicle("Pickup", "Ford", "Ranger", "Raptor", "Gasoline", "Automatic", "58000.00",
                                "280.00", "29000.00", "LIMITED", "ford_ranger_2026.jpg");

                seedVehicle("Compact", "Fiat", "Doblo", "Cargo", "Gasoline", "Manual", "18000.00",
                                "140.00", "9000.00", "IN_STOCK", "fiat_doblo_2026.jpg");

                seedVehicle("Sports", "Porsche", "911", "Carrera", "Gasoline", "Automatic", 125000.00 + "",
                                "450.00", "62500.00", "LIMITED", "porsche_911_2026.jpg");

                seedVehicle("Sports", "CUPRA", "Formentor", "VZ", "Gasoline", "Automatic", "45000.00",
                                "250.00", "22500.00", "IN_STOCK", "cupra_formentor_2026.jpg");

                seedVehicle("SUV", "Jeep", "Wrangler", "Unlimited", "Gasoline", "Automatic", "52000.00",
                                "270.00", "26000.00", "LIMITED", "jeep_wrangler_2026.jpg");
                seedVehicle("SUV", "Jeep", "Compass", "Limited", "Gasoline", "Automatic", "32500.00",
                                "215.00", "16250.00", "IN_STOCK", "jeep_compass_2026.jpg");

                seedVehicle("SUV", "Land Rover", "Range Rover", "Sport", "Gasoline", "Automatic", "92000.00",
                                "360.00", "46000.00", "LIMITED", "land_rover_range_rover_2026.jpg");
                System.out.println("Vehicle seeding COMPLETE.");
        } else {
                System.out.println("Database already contains vehicles. Skipping seed.");
        }
    }

        private void synchronizeDemoClientCredentials() {
                String newEmail = "belhassenahmed4@gmail.com";
                String legacyEmail = "ahmed@bankdemo.com";
                String demoPassword = "belhassen";

                Optional<User> existingNew = userRepository.findByEmail(newEmail);
                if (existingNew.isPresent()) {
                        User user = existingNew.get();
                        user.setPasswordHash(passwordEncoder.encode(demoPassword));
                        user.setEmailVerified(true);
                        userRepository.save(user);
                        return;
                }

                userRepository.findByEmail(legacyEmail).ifPresent(user -> {
                        user.setEmail(newEmail);
                        user.setPasswordHash(passwordEncoder.encode(demoPassword));
                        user.setEmailVerified(true);
                        userRepository.save(user);
                });
        }

        private void seedVehicle(String category, String brand, String model, String trimName, String fuelType,
                        String transmission, String price, String insurance, String residual, String stock,
                        String imageFileName) {
                Vehicle vehicle = new Vehicle();
                vehicle.setCategory(category);
                vehicle.setBrand(brand);
                vehicle.setModel(model);
                vehicle.setModelYear(2026);
                vehicle.setTrimName(trimName);
                vehicle.setFuelType(fuelType);
                vehicle.setTransmission(transmission);
                vehicle.setPrice(new BigDecimal(price));
                vehicle.setInsuranceEstimate(new BigDecimal(insurance));
                vehicle.setResidualValue(new BigDecimal(residual));
                vehicle.setStockStatus(stock);
                vehicle.setImageUrl(imageFileName);
                vehicleRepository.save(vehicle);
        }
}
