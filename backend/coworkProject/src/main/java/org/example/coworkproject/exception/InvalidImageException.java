package org.example.coworkproject.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class InvalidImageException extends ResponseStatusException {

    public InvalidImageException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
