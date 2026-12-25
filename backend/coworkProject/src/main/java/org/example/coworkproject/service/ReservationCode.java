package org.example.coworkproject.service;

import java.util.random.RandomGenerator;

/** The code of the pass: short enough to read aloud. */
public final class ReservationCode {

    /** Without the characters that look alike: 0 and O, 1, I and L. */
    private static final String CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    private static final int LENGTH = 6;

    private ReservationCode() {
    }

    public static String next(RandomGenerator random) {
        StringBuilder code = new StringBuilder(LENGTH);
        for (int i = 0; i < LENGTH; i++) {
            code.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
        }
        return code.toString();
    }
}
