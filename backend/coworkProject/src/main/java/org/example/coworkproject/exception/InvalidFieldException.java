package org.example.coworkproject.exception;

import lombok.Getter;

/** A rule on one field that Bean Validation cannot check. Answers like a validation error. */
@Getter
public class InvalidFieldException extends RuntimeException {

    private final String field;

    public InvalidFieldException(String field, String message) {
        super(message);
        this.field = field;
    }
}
