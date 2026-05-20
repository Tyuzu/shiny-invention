package user

import (
	"context"
	"testing"
)

func TestCreate(t *testing.T) {
	svc := NewService(NewMemoryRepository())
	_, err := svc.Create(context.Background(), User{
		Email: "a@b.com",
		Name:  "Alice",
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
}
