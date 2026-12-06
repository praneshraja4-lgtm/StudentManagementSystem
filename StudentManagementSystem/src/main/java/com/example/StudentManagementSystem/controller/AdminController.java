
package com.example.StudentManagementSystem.controller;

import com.example.StudentManagementSystem.dto.StaffResponse;
import com.example.StudentManagementSystem.service.StudentService;
import com.example.StudentManagementSystem.service.UserAccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final UserAccountService userAccountService;
    private final StudentService studentService;

    public AdminController(
            UserAccountService userAccountService,
            StudentService studentService) {

        this.userAccountService = userAccountService;
        this.studentService = studentService;
    }

    // Create staff account
    @PostMapping("/staff")
    public ResponseEntity<String> createStaff(
            @RequestParam String name,
            @RequestParam String username,
            @RequestParam String password) {

        userAccountService.createStaff(name, username, password);

        return ResponseEntity.ok("Staff account created successfully");
    }

    // Get all staff accounts
    @GetMapping("/staff")
    public List<StaffResponse> getAllStaff() {

        return userAccountService.getAllStaff()
                .stream()
                .map(account -> new StaffResponse(
                        account.getId(),
                        account.getName(),
                        account.getUsername()
                ))
                .toList();
    }

    // Assign student to staff
    @PostMapping("/assign-student")
    public ResponseEntity<String> assignStudent(
            @RequestParam Long studentId,
            @RequestParam String staffUsername) {

        studentService.assignStudentToStaff(studentId, staffUsername);

        return ResponseEntity.ok("Student assigned successfully");
    }

    // Reset staff password
    @PostMapping("/reset-staff-password")
    public ResponseEntity<String> resetStaffPassword(
            @RequestParam String username,
            @RequestParam String newPassword) {

        userAccountService.resetStaffPassword(username, newPassword);

        return ResponseEntity.ok("Staff password reset successfully");
    }
}
