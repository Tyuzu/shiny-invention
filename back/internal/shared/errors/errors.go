package errors

import "fmt"

type AppError struct {
	Status  int
	Code    string
	Message string
}

func (e AppError) Error() string {
	if e.Code == "" {
		return e.Message
	}
	return fmt.Sprintf("%s: %s", e.Code, e.Message)
}

func New(status int, code, message string) AppError {
	return AppError{Status: status, Code: code, Message: message}
}
