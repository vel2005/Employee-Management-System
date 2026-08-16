package com.example.employeemanagement.dto;

import com.example.employeemanagement.entity.LeaveStatus;
import jakarta.validation.constraints.NotNull;

public class LeaveApprovalDTO {

    @NotNull(message = "Leave status is required")
    private LeaveStatus status;

    private String adminComment;

    public LeaveApprovalDTO() {
    }

    public LeaveApprovalDTO(LeaveStatus status, String adminComment) {
        this.status = status;
        this.adminComment = adminComment;
    }

    public LeaveStatus getStatus() {
        return status;
    }

    public void setStatus(LeaveStatus status) {
        this.status = status;
    }

    public String getAdminComment() {
        return adminComment;
    }

    public void setAdminComment(String adminComment) {
        this.adminComment = adminComment;
    }
}
