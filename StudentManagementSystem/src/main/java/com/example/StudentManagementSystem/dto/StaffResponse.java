
package com.example.StudentManagementSystem.dto;

public class StaffResponse {

    private Long id;
    private String name;
    private String username;

    public StaffResponse() {
    }

    public StaffResponse(Long id, String name, String username) {
        this.id = id;
        this.name = name;
        this.username = username;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getUsername() {
        return username;
    }
}
