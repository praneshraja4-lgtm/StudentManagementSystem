
package com.example.StudentManagementSystem.controller;

import com.example.StudentManagementSystem.model.Student;
import com.example.StudentManagementSystem.service.StudentService;
import com.example.StudentManagementSystem.service.UserAccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService studentService;
    private final UserAccountService userAccountService;

    public StudentController(
            StudentService studentService,
            UserAccountService userAccountService) {

        this.studentService = studentService;
        this.userAccountService = userAccountService;
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Admin and Staff can create students
    @PostMapping
    public Student addStudent(
            @Valid @RequestBody Student student,
            Authentication authentication) {

        if (isAdmin(authentication)) {
            return studentService.saveStudent(student);
        }

        return studentService.saveStudentForStaff(
                student,
                authentication.getName()
        );
    }

    // Admin sees all students; Staff sees assigned students
    @GetMapping
    public List<Student> getAllStudents(Authentication authentication) {

        return studentService.getStudentsForUser(
                authentication.getName(),
                isAdmin(authentication)
        );
    }

    // Search students
    @GetMapping("/search")
    public List<Student> searchStudents(
            @RequestParam String name,
            Authentication authentication) {

        return studentService.searchStudentsForUser(
                name,
                authentication.getName(),
                isAdmin(authentication)
        );
    }

    // Get student by ID
    @GetMapping("/{id}")
    public Student getStudentById(
            @PathVariable Long id,
            Authentication authentication) {

        return studentService.getStudentForUser(
                id,
                authentication.getName(),
                isAdmin(authentication)
        );
    }

    // Update student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody Student student,
            Authentication authentication) {

        return studentService.updateStudentForUser(
                id,
                student,
                authentication.getName(),
                isAdmin(authentication)
        );
    }

    // Delete student
    @DeleteMapping("/{id}")
    public String deleteStudent(
            @PathVariable Long id,
            Authentication authentication) {

        studentService.deleteStudentForUser(
                id,
                authentication.getName(),
                isAdmin(authentication)
        );

        return "Student deleted successfully";
    }

    // Student sees their own profile
    @GetMapping("/profile")
    public Student getMyProfile(Authentication authentication) {

        return userAccountService.getStudentProfile(
                authentication.getName()
        );
    }
}
