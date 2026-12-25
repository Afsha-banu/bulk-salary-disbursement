package com.afsha.bulk_salary_backend.controller;

import com.afsha.bulk_salary_backend.attendance.Attendance;
import com.afsha.bulk_salary_backend.service.AttendanceService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://salaryflow-pro-nine.vercel.app"
})
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // Get attendance for a particular date
    @GetMapping
    public List<Attendance> getAttendanceByDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return attendanceService.getAttendanceByDate(date);
    }

    // Get attendance history of an employee
    @GetMapping("/employee/{employeeId}")
    public List<Attendance> getEmployeeAttendance(
            @PathVariable Long employeeId) {

        return attendanceService.getEmployeeAttendance(employeeId);
    }

    // Mark or update employee attendance
    @PostMapping
    public Attendance markAttendance(
            @RequestParam Long employeeId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestParam String status) {

        return attendanceService.markAttendance(
                employeeId, date, status
        );
    }
}