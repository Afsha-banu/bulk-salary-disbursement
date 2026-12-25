package com.afsha.bulk_salary_backend.controller;

import com.afsha.bulk_salary_backend.holiday.CompanyHoliday;
import com.afsha.bulk_salary_backend.service.CompanyHolidayService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/holidays")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://salaryflow-pro-nine.vercel.app"
})
public class CompanyHolidayController {

    private final CompanyHolidayService holidayService;

    public CompanyHolidayController(
            CompanyHolidayService holidayService) {
        this.holidayService = holidayService;
    }

    // Get all company holidays
    @GetMapping
    public List<CompanyHoliday> getAllHolidays() {
        return holidayService.getAllHolidays();
    }

    // Add a company holiday
    @PostMapping
    public CompanyHoliday addHoliday(
            @RequestBody CompanyHoliday holiday) {
        return holidayService.addHoliday(holiday);
    }

    // Delete a company holiday
    @DeleteMapping("/{id}")
    public String deleteHoliday(@PathVariable Long id) {
        holidayService.deleteHoliday(id);
        return "Company holiday deleted successfully.";
    }
}