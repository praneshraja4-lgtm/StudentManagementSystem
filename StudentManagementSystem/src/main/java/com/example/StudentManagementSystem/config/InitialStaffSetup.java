
package com.example.StudentManagementSystem.config;

import com.example.StudentManagementSystem.repository.UserAccountRepository;
import com.example.StudentManagementSystem.service.UserAccountService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class InitialStaffSetup {

    @Bean
    public CommandLineRunner createInitialStaff(
            UserAccountService userAccountService,
            UserAccountRepository userAccountRepository,
            @Value("${app.initial-staff.username}") String username,
            @Value("${app.initial-staff.password}") String password) {

        return args -> {
            if (!userAccountRepository.existsByUsername(username)) {
                userAccountService.createStaff(username, password);
                System.out.println("Initial staff account created.");
            } else {
                System.out.println("Initial staff account already exists.");
            }
        };
    }
}
