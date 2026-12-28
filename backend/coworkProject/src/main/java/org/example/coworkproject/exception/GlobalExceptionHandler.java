package org.example.coworkproject.exception;

import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import tools.jackson.core.JacksonException;

import java.util.LinkedHashMap;
import java.util.Map;

/** Every error leaves as application/problem+json. `detail` is meant to be shown to people. */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final String INVALID_DATA = "Revisá los datos ingresados.";
    private static final String INVALID_VALUE = "Ese valor no es válido.";

    @ExceptionHandler(ObjectNotFoundException.class)
    ProblemDetail notFound(ObjectNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler({EmailTakenException.class, ConflictException.class})
    ProblemDetail conflict(RuntimeException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }

    @ExceptionHandler({InvalidTimeException.class, InvalidImageException.class})
    ProblemDetail badRequest(RuntimeException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(InvalidFieldException.class)
    ProblemDetail invalidField(InvalidFieldException e) {
        return invalidData(Map.of(e.getField(), e.getMessage()));
    }

    /** A form that cannot be read, such as one without a boundary. One that is too large has its own answer. */
    @ExceptionHandler(MultipartException.class)
    ProblemDetail unreadableForm(MultipartException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, INVALID_DATA);
    }

    /** A failed login. A request without a session never gets here: ProblemResponses answers it. */
    @ExceptionHandler(BadCredentialsException.class)
    ProblemDetail badCredentials(BadCredentialsException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "El email o la contraseña no son correctos.");
    }

    /** Raised by @PreAuthorize or by a service. */
    @ExceptionHandler(AccessDeniedException.class)
    ProblemDetail forbidden(AccessDeniedException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, "No tenés permiso para hacer esto.");
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception e, HttpServletRequest request) {
        log.error("Unexpected error on {} {}", request.getMethod(), request.getRequestURI(), e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Algo salió mal de nuestro lado. Probá de nuevo en un momento.");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(error -> errors.putIfAbsent(error.getField(),
                // The default one names Java classes
                error.isBindingFailure() ? INVALID_VALUE : error.getDefaultMessage()));
        return ResponseEntity.status(status).headers(headers).body(invalidData(errors));
    }

    /** Says which field has something of another type, such as 2.5 seats. */
    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(
            HttpMessageNotReadableException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (e.getCause() instanceof JacksonException mismatch && !mismatch.getPath().isEmpty()
                && mismatch.getPath().getFirst().getPropertyName() != null) {
            String field = mismatch.getPath().getFirst().getPropertyName();
            return ResponseEntity.status(status).headers(headers).body(invalidData(Map.of(field, INVALID_VALUE)));
        }
        return super.handleHttpMessageNotReadable(e, headers, status, request);
    }

    /** The rest of Spring's own errors (unreadable JSON, unknown path, file too large) come in English. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception e, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        String detail = switch (status.value()) {
            case 404 -> "No encontramos lo que buscás.";
            case 405 -> "Esa operación no está disponible.";
            case 413 -> "La imagen no puede pesar más de 5 MB.";
            default -> INVALID_DATA;
        };
        return super.handleExceptionInternal(e, ProblemDetail.forStatusAndDetail(status, detail), headers, status, request);
    }

    private static ProblemDetail invalidData(Map<String, String> errors) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, INVALID_DATA);
        problem.setProperty("errors", errors);
        return problem;
    }
}
