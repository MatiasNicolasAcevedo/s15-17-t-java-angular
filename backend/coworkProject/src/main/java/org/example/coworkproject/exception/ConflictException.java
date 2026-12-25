package org.example.coworkproject.exception;

/** The request is valid, but the current state of the data does not allow it. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
