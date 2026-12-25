package org.example.coworkproject.exception;

public class EmailTakenException extends RuntimeException {

    public EmailTakenException() {
        super("Ya hay una cuenta con ese email.");
    }
}
