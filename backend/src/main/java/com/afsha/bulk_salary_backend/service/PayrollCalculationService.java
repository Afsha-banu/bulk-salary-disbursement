package com.afsha.bulk_salary_backend.service;

import com.afsha.bulk_salary_backend.attendance.Attendance;
import com.afsha.bulk_salary_backend.entity.Employee;
import com.afsha.bulk_salary_backend.repository.AttendanceRepository;
import com.afsha.bulk_salary_backend.repository.EmployeeRepository;
import com.afsha.bulk_salary_backend.repository.CompanyHolidayRepository;
import com.afsha.bulk_salary_backend.holiday.CompanyHoliday;

import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class PayrollCalculationService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final CompanyHolidayRepository holidayRepository;

    public PayrollCalculationService(
            AttendanceRepository attendanceRepository,
            EmployeeRepository employeeRepository,
            CompanyHolidayRepository holidayRepository) {

        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.holidayRepository = holidayRepository;
    }

    public Map<String, Object> calculateMonthlySalary(
            Long employeeId, int year, int month) {

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new RuntimeException("Employee not found"));

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate today = LocalDate.now();

        if (yearMonth.isAfter(YearMonth.from(today))) {
            throw new IllegalArgumentException(
                    "Future month payroll cannot be calculated.");
        }

        LocalDate monthStart = yearMonth.atDay(1);
        LocalDate monthEnd = yearMonth.atEndOfMonth();

        boolean monthCompleted = !monthEnd.isAfter(today);

        LocalDate attendanceEndDate = monthCompleted
                ? monthEnd
                : today;

        int totalWorkingDays = 0;
        int elapsedWorkingDays = 0;
        int presentDays = 0;
        int absentDays = 0;
        int paidLeaveDays = 0;
        int missingDays = 0;

        // Get company holidays for this month
        List<CompanyHoliday> holidays =
                holidayRepository.findAllByOrderByHolidayDateAsc();

        Set<LocalDate> holidayDates = new HashSet<>();

        for (CompanyHoliday holiday : holidays) {
            if (YearMonth.from(holiday.getHolidayDate())
                    .equals(yearMonth)) {

                holidayDates.add(holiday.getHolidayDate());
            }
        }

        // Get employee attendance records
        List<Attendance> records =
                attendanceRepository.findByEmployeeId(employeeId);

        Map<LocalDate, String> attendanceMap = new HashMap<>();

        for (Attendance record : records) {

            if (YearMonth.from(record.getAttendanceDate())
                    .equals(yearMonth)) {

                attendanceMap.put(
                        record.getAttendanceDate(),
                        record.getStatus()
                );
            }
        }

        // Count total working days excluding Sundays and holidays
        for (LocalDate date = monthStart;
             !date.isAfter(monthEnd);
             date = date.plusDays(1)) {

            if (date.getDayOfWeek() != DayOfWeek.SUNDAY
                    && !holidayDates.contains(date)) {

                totalWorkingDays++;
            }
        }

        // Calculate attendance up to today
        for (LocalDate date = monthStart;
             !date.isAfter(attendanceEndDate);
             date = date.plusDays(1)) {

            if (date.getDayOfWeek() == DayOfWeek.SUNDAY
                    || holidayDates.contains(date)) {
                continue;
            }

            elapsedWorkingDays++;

            String status = attendanceMap.get(date);

            if (status == null) {

                missingDays++;

            } else if ("PRESENT".equals(status)) {

                presentDays++;

            } else if ("ABSENT".equals(status)) {

                absentDays++;

            } else if ("LEAVE".equals(status)) {

                paidLeaveDays++;
            }
        }

        // Calculate salary and absent-day deduction
        double monthlySalary = employee.getSalary();

        double dailySalary = totalWorkingDays == 0
                ? 0
                : monthlySalary / totalWorkingDays;

        double deduction = dailySalary * absentDays;

        double netSalary = monthlySalary - deduction;

        Map<String, Object> result = new HashMap<>();

        result.put("employeeId", employee.getId());
        result.put("employeeName", employee.getEmployeeName());
        result.put("monthlySalary", monthlySalary);

        result.put("totalWorkingDays", totalWorkingDays);
        result.put("elapsedWorkingDays", elapsedWorkingDays);

        result.put("presentDays", presentDays);
        result.put("absentDays", absentDays);
        result.put("paidLeaveDays", paidLeaveDays);
        result.put("missingDays", missingDays);

        result.put("dailySalary", dailySalary);
        result.put("deduction", deduction);

        if (missingDays > 0) {

            result.put("status", "INCOMPLETE");
            result.put("message",
                    "Attendance is incomplete. Please mark all working days.");
            result.put("netSalary", null);

        } else if (!monthCompleted) {

            result.put("status", "IN_PROGRESS");
            result.put("message",
                    "Provisional salary calculated successfully based on attendance so far.");
            result.put("netSalary", netSalary);

        } else {

            result.put("status", "COMPLETED");
            result.put("message", "Salary calculated successfully.");
            result.put("netSalary", netSalary);
        }

        return result;
    }
}