package auth

import (
	"context"
	"errors"
	"strings"
	"time"

	"allpro/internal/modules/user"
)

type Service struct {
	userRepo user.Repository
}

func NewService(userRepo user.Repository) *Service {
	return &Service{userRepo: userRepo}
}

type LoginResponse struct {
	Token string    `json:"token"`
	User  user.User `json:"user"`
}

func (s *Service) Login(ctx context.Context, email, password string) (*LoginResponse, error) {
	if strings.TrimSpace(email) == "" || strings.TrimSpace(password) == "" {
		return nil, errors.New("email and password are required")
	}

	// Create or get demo user
	demoUser := user.User{
		Email:     email,
		Name:      email,
		CreatedAt: time.Now().UTC(),
	}

	// Create user via repository (or could look up existing)
	createdUser, err := s.userRepo.Create(ctx, demoUser)
	if err != nil {
		return nil, err
	}

	return &LoginResponse{
		Token: "demo-token",
		User:  createdUser,
	}, nil
}
