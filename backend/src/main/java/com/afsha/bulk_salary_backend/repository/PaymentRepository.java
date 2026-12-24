package com.afsha.bulk_salary_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.afsha.bulk_salary_backend.payment.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
}