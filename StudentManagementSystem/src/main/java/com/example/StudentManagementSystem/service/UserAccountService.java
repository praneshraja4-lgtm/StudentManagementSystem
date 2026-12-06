
package com.example.StudentManagementSystem.service;

import com.example.StudentManagementSystem.model.Student;
import com.example.StudentManagementSystem.model.UserAccount;
import com.example.StudentManagementSystem.repository.StudentRepository;
import com.example.StudentManagementSystem.repository.UserAccountRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserAccountService {

    private final UserAccountRepository userAccountRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAccountService(
            UserAccountRepository userAccountRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder) {

        this.userAccountRepository = userAccountRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserAccount createStaff(String username, String password) {
        return createStaff(username, username, password);
    }

    public UserAccount createStaff(
            String name,
            String username,
            String password) {

        if (userAccountRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already exists");
        }

        UserAccount account = new UserAccount(
                username,
                passwordEncoder.encode(password),
                "STAFF",
                null
        );

        account.setName(name);
        return userAccountRepository.save(account);
    }

    public List<UserAccount> getAllStaff() {
        return userAccountRepository.findAll()
                .stream()
                .filter(account -> "STAFF".equals(account.getRole()))
                .toList();
    }

    // Reset staff password
    public void resetStaffPassword(
            String username,
            String newPassword) {

        UserAccount account = userAccountRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Staff account not found"));

        if (!"STAFF".equals(account.getRole())) {
            throw new RuntimeException("This account is not a staff account");
        }

        account.setPassword(passwordEncoder.encode(newPassword));
        userAccountRepository.save(account);
    }

    public UserAccount createStudentAccount(
            Long studentId,
            String username,
            String password) {

        if (userAccountRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already exists");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        UserAccount account = new UserAccount(
                username,
                passwordEncoder.encode(password),
                "STUDENT",
                student
        );

        return userAccountRepository.save(account);
    }

    public Student getStudentProfile(String username) {

        UserAccount account = userAccountRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));

        if (!"STUDENT".equals(account.getRole())
                || account.getStudent() == null) {
            throw new RuntimeException("Student profile not found");
        }

        return account.getStudent();
    }

    public UserAccount login(String username, String password) {

        UserAccount account = userAccountRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Invalid username or password"));

        if (!passwordEncoder.matches(password, account.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        return account;
    }
}
