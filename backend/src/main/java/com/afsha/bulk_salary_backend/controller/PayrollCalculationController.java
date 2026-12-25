package com.afsha.bulk_salary_backend.controller;

import com.afsha.bulk_salary_backend.service.PayrollCalculationService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://salaryflow-pro-nine.vercel.app"
})
public class PayrollCalculationController {

    private final PayrollCalculationService payrollCalculationService;

    public PayrollCalculationController(
            PayrollCalculationService payrollCalculationService) {
        this.payrollCalculationService = payrollCalculationService;
    }

    @GetMapping("/calculate/{employeeId}")
    public Map<String, Object> calculateSalary(
            @PathVariable Long employeeId,
            @RequestParam int year,
            @RequestParam int month) {

        return payrollCalculationService.calculateMonthlySalary(
                employeeId, year, month
        );
    }
}