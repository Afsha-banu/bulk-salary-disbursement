package com.afsha.bulk_salary_backend.service;

import com.afsha.bulk_salary_backend.holiday.CompanyHoliday;
import com.afsha.bulk_salary_backend.repository.CompanyHolidayRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class CompanyHolidayService {

    private final CompanyHolidayRepository holidayRepository;

    public CompanyHolidayService(
            CompanyHolidayRepository holidayRepository) {
        this.holidayRepository = holidayRepository;
    }

    // Get all company holidays
    public List<CompanyHoliday> getAllHolidays() {
        return holidayRepository.findAllByOrderByHolidayDateAsc();
    }

    // Add a company holiday
    public CompanyHoliday addHoliday(CompanyHoliday holiday) {

        if (holiday.getHolidayDate() == null) {
            throw new IllegalArgumentException(
                    "Holiday date is required.");
        }

        if (holiday.getHolidayName() == null
                || holiday.getHolidayName().isBlank()) {
            throw new IllegalArgumentException(
                    "Holiday name is required.");
        }

        if (holidayRepository.existsByHolidayDate(
                holiday.getHolidayDate())) {
            throw new IllegalArgumentException(
                    "A holiday already exists on this date.");
        }

        return holidayRepository.save(holiday);
    }

    // Delete a company holiday
    public void deleteHoliday(Long id) {

        CompanyHoliday holiday = holidayRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Holiday not found."));

        holidayRepository.delete(holiday);
    }

    // Check whether a date is a company holiday
    public boolean isCompanyHoliday(LocalDate date) {
        return holidayRepository.existsByHolidayDate(date);
    }
}