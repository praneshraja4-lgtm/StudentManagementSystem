
package com.example.StudentManagementSystem.dto;

public class LoginResponse {

    private String username;
    private String role;
    private Long studentId;

    public LoginResponse(String username, String role, Long studentId) {
        this.username = username;
        this.role = role;
        this.studentId = studentId;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public Long getStudentId() {
        return studentId;
    }
}
