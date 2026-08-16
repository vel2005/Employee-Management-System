package com.example.employeemanagement.dto;

import com.example.employeemanagement.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserProfileDTO {

    private Long id;

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private Role role;

    private EmployeeDTO employeeProfile;

    public UserProfileDTO() {
    }

    public UserProfileDTO(Long id, String username, String email, Role role, EmployeeDTO employeeProfile) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.role = role;
        this.employeeProfile = employeeProfile;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public EmployeeDTO getEmployeeProfile() {
        return employeeProfile;
    }

    public void setEmployeeProfile(EmployeeDTO employeeProfile) {
        this.employeeProfile = employeeProfile;
    }
}
