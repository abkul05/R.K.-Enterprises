package com.rkenterprises.config;

import com.rkenterprises.user.Role;
import com.rkenterprises.user.User;
import com.rkenterprises.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataBootstrap implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataBootstrap.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties properties;

    public DataBootstrap(UserRepository userRepository, PasswordEncoder passwordEncoder, AppProperties properties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Override
    public void run(String... args) {
        String adminEmail = properties.admin().email();
        if (adminEmail != null && !adminEmail.isBlank() && !userRepository.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User();
            admin.setName(properties.admin().name() != null ? properties.admin().name() : "RK Enterprises Admin");
            admin.setEmail(adminEmail.toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(properties.admin().password()));
            admin.setRole(Role.ADMIN);
            admin.setCompanyName("RK Enterprises");
            userRepository.save(admin);
            log.info("Seeded default admin account: {}", admin.getEmail());
        }
    }
}
