package user

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"strings"
)

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) List(ctx context.Context) ([]User, error) {
	return s.repo.List(ctx)
}

func (s *Service) Create(ctx context.Context, u User) (User, error) {
	u.Email = strings.TrimSpace(u.Email)
	u.Name = strings.TrimSpace(u.Name)

	if u.Email == "" || !strings.Contains(u.Email, "@") {
		return User{}, errors.New("valid email is required")
	}
	if len(u.Name) < 2 {
		return User{}, errors.New("name is required")
	}
	u.ID = newID()

	return s.repo.Create(ctx, u)
}

func newID() string {
	buf := make([]byte, 8)
	_, _ = rand.Read(buf)
	return hex.EncodeToString(buf)
}
