
package com.example.StudentManagementSystem.service;

import com.example.StudentManagementSystem.model.Student;
import com.example.StudentManagementSystem.model.UserAccount;
import com.example.StudentManagementSystem.repository.StudentRepository;
import com.example.StudentManagementSystem.repository.UserAccountRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserAccountRepository userAccountRepository;

    public StudentService(
            StudentRepository studentRepository,
            UserAccountRepository userAccountRepository) {

        this.studentRepository = studentRepository;
        this.userAccountRepository = userAccountRepository;
    }

    // Staff creates a student and automatically assigns the student to themselves
    public Student saveStudentForStaff(Student student, String staffUsername) {

        UserAccount staff = userAccountRepository
                .findByUsername(staffUsername)
                .orElseThrow(() -> new RuntimeException("Staff account not found"));

        if (!"STAFF".equals(staff.getRole())) {
            throw new RuntimeException("Only Staff can create students");
        }

        student.setAssignedStaff(staff);

        return studentRepository.save(student);
    }

    // Existing save method
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }

    public List<Student> getStudentsForUser(String username, boolean isAdmin) {

        if (isAdmin) {
            return studentRepository.findAll();
        }

        return studentRepository.findByAssignedStaff_Username(username);
    }

    public List<Student> searchStudentsForUser(
            String name, String username, boolean isAdmin) {

        if (isAdmin) {
            return studentRepository.findByNameContainingIgnoreCase(name);
        }

        return studentRepository
                .findByNameContainingIgnoreCaseAndAssignedStaff_Username(
                        name, username);
    }

    public Student getStudentForUser(
            Long id, String username, boolean isAdmin) {

        Student student = getStudentById(id);

        if (!isAdmin && (student.getAssignedStaff() == null
                || !student.getAssignedStaff().getUsername().equals(username))) {
            throw new RuntimeException("You cannot access this student");
        }

        return student;
    }

    public Student updateStudentForUser(
            Long id, Student updatedStudent, String username, boolean isAdmin) {

        Student existingStudent = getStudentForUser(id, username, isAdmin);

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setAge(updatedStudent.getAge());
        existingStudent.setEmail(updatedStudent.getEmail());
        existingStudent.setCourse(updatedStudent.getCourse());

        return studentRepository.save(existingStudent);
    }

    public void deleteStudentForUser(
            Long id, String username, boolean isAdmin) {

        Student student = getStudentForUser(id, username, isAdmin);
        studentRepository.delete(student);
    }

    public Student assignStudentToStaff(Long studentId, String staffUsername) {

        Student student = getStudentById(studentId);

        UserAccount staff = userAccountRepository
                .findByUsername(staffUsername)
                .orElseThrow(() -> new RuntimeException("Staff account not found"));

        if (!"STAFF".equals(staff.getRole())) {
            throw new RuntimeException("Selected account is not a staff account");
        }

        student.setAssignedStaff(staff);

        return studentRepository.save(student);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public List<Student> searchStudents(String name) {
        return studentRepository.findByNameContainingIgnoreCase(name);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found with ID: " + id));
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student existingStudent = getStudentById(id);

        existingStudent.setName(updatedStudent.getName());
        existingStudent.setAge(updatedStudent.getAge());
        existingStudent.setEmail(updatedStudent.getEmail());
        existingStudent.setCourse(updatedStudent.getCourse());

        return studentRepository.save(existingStudent);
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }
}
