package com.pawfund.exception;

/**
 * Exception khi truy cập chéo dữ liệu trạm khác.
 */
public class ForbiddenShelterAccessException extends RuntimeException {
    public ForbiddenShelterAccessException(String message) {
        super(message);
    }

    public ForbiddenShelterAccessException() {
        super("Bạn không có quyền truy cập dữ liệu của trạm này");
    }
}
