package com.afsha.bulk_salary_backend.service;

import com.afsha.bulk_salary_backend.attendance.Attendance;
import com.afsha.bulk_salary_backend.entity.Employee;
import com.afsha.bulk_salary_backend.repository.AttendanceRepository;
import com.afsha.bulk_salary_backend.repository.EmployeeRepository;
import com.afsha.bulk_salary_backend.repository.CompanyHolidayRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final CompanyHolidayRepository holidayRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EmployeeRepository employeeRepository,
            CompanyHolidayRepository holidayRepository) {

        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.holidayRepository = holidayRepository;
    }

    public List<Attendance> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }

    public List<Attendance> getEmployeeAttendance(Long employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Attendance markAttendance(
            Long employeeId,
            LocalDate date,
            String status) {

        if (date == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required.");
        }

        if (status == null ||
                !List.of("PRESENT", "ABSENT", "LEAVE").contains(status)) {
            throw new IllegalArgumentException(
                    "Invalid status. Use PRESENT, ABSENT or LEAVE.");
        }

        if (holidayRepository.existsByHolidayDate(date)) {
            throw new IllegalArgumentException(
                    "Company holiday. Attendance cannot be marked.");
        }

        if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            throw new IllegalArgumentException(
                    "Sunday is not a working day. Attendance cannot be marked.");
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Employee not found: " + employeeId));

        Attendance attendance = attendanceRepository
                .findByEmployeeIdAndAttendanceDate(employeeId, date)
                .orElse(new Attendance());

        attendance.setEmployee(employee);
        attendance.setAttendanceDate(date);
        attendance.setStatus(status);

        return attendanceRepository.save(attendance);
    }
}