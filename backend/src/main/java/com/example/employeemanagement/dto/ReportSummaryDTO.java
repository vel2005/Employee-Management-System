package com.example.employeemanagement.dto;

import java.util.Map;

public class ReportSummaryDTO {

    private long totalEmployees;
    private long activeEmployees;
    private long inactiveEmployees;

    private long todayPresentCount;
    private long todayLateCount;
    private long todayAbsentCount;

    private long pendingLeaveRequests;
    private long approvedLeaveRequests;

    private double totalMonthlyPayrollBudget;
    private Map<String, Long> departmentEmployeeCounts;
    private Map<String, Double> departmentSalaryCosts;

    public ReportSummaryDTO() {
    }

    public ReportSummaryDTO(long totalEmployees, long activeEmployees, long inactiveEmployees, long todayPresentCount, long todayLateCount, long todayAbsentCount, long pendingLeaveRequests, long approvedLeaveRequests, double totalMonthlyPayrollBudget, Map<String, Long> departmentEmployeeCounts, Map<String, Double> departmentSalaryCosts) {
        this.totalEmployees = totalEmployees;
        this.activeEmployees = activeEmployees;
        this.inactiveEmployees = inactiveEmployees;
        this.todayPresentCount = todayPresentCount;
        this.todayLateCount = todayLateCount;
        this.todayAbsentCount = todayAbsentCount;
        this.pendingLeaveRequests = pendingLeaveRequests;
        this.approvedLeaveRequests = approvedLeaveRequests;
        this.totalMonthlyPayrollBudget = totalMonthlyPayrollBudget;
        this.departmentEmployeeCounts = departmentEmployeeCounts;
        this.departmentSalaryCosts = departmentSalaryCosts;
    }

    public long getTotalEmployees() {
        return totalEmployees;
    }

    public void setTotalEmployees(long totalEmployees) {
        this.totalEmployees = totalEmployees;
    }

    public long getActiveEmployees() {
        return activeEmployees;
    }

    public void setActiveEmployees(long activeEmployees) {
        this.activeEmployees = activeEmployees;
    }

    public long getInactiveEmployees() {
        return inactiveEmployees;
    }

    public void setInactiveEmployees(long inactiveEmployees) {
        this.inactiveEmployees = inactiveEmployees;
    }

    public long getTodayPresentCount() {
        return todayPresentCount;
    }

    public void setTodayPresentCount(long todayPresentCount) {
        this.todayPresentCount = todayPresentCount;
    }

    public long getTodayLateCount() {
        return todayLateCount;
    }

    public void setTodayLateCount(long todayLateCount) {
        this.todayLateCount = todayLateCount;
    }

    public long getTodayAbsentCount() {
        return todayAbsentCount;
    }

    public void setTodayAbsentCount(long todayAbsentCount) {
        this.todayAbsentCount = todayAbsentCount;
    }

    public long getPendingLeaveRequests() {
        return pendingLeaveRequests;
    }

    public void setPendingLeaveRequests(long pendingLeaveRequests) {
        this.pendingLeaveRequests = pendingLeaveRequests;
    }

    public long getApprovedLeaveRequests() {
        return approvedLeaveRequests;
    }

    public void setApprovedLeaveRequests(long approvedLeaveRequests) {
        this.approvedLeaveRequests = approvedLeaveRequests;
    }

    public double getTotalMonthlyPayrollBudget() {
        return totalMonthlyPayrollBudget;
    }

    public void setTotalMonthlyPayrollBudget(double totalMonthlyPayrollBudget) {
        this.totalMonthlyPayrollBudget = totalMonthlyPayrollBudget;
    }

    public Map<String, Long> getDepartmentEmployeeCounts() {
        return departmentEmployeeCounts;
    }

    public void setDepartmentEmployeeCounts(Map<String, Long> departmentEmployeeCounts) {
        this.departmentEmployeeCounts = departmentEmployeeCounts;
    }

    public Map<String, Double> getDepartmentSalaryCosts() {
        return departmentSalaryCosts;
    }

    public void setDepartmentSalaryCosts(Map<String, Double> departmentSalaryCosts) {
        this.departmentSalaryCosts = departmentSalaryCosts;
    }
}
