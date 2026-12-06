
package com.example.StudentManagementSystem.repository;

import com.example.StudentManagementSystem.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findByNameContainingIgnoreCase(String name);

    // Get students assigned to a particular staff member
    List<Student> findByAssignedStaff_Username(String username);

    // Search only students assigned to a particular staff member
    List<Student> findByNameContainingIgnoreCaseAndAssignedStaff_Username(
            String name,
            String username
    );
}
