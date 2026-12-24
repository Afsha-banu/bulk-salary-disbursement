package com.afsha.bulk_salary_backend.repository;

import com.afsha.bulk_salary_backend.holiday.CompanyHoliday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.List;

@Repository
public interface CompanyHolidayRepository
        extends JpaRepository<CompanyHoliday, Long> {

    Optional<CompanyHoliday> findByHolidayDate(LocalDate holidayDate);

    List<CompanyHoliday> findAllByOrderByHolidayDateAsc();

    boolean existsByHolidayDate(LocalDate holidayDate);
}