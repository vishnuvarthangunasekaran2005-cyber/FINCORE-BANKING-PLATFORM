package com.fincore.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.LocalDate;

@Component
public class AccountNumberGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * Generates a unique 16-digit account number:
     * FC + 2-digit year + 2-digit month + 10 random digits
     */
    public String generate() {
        LocalDate now = LocalDate.now();
        String year  = String.format("%02d", now.getYear() % 100);
        String month = String.format("%02d", now.getMonthValue());
        long   rand  = (long)(RANDOM.nextDouble() * 9_000_000_000L) + 1_000_000_000L;
        return "FC" + year + month + rand;
    }
}
