package article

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

func (s *Service) List(ctx context.Context) ([]Article, error) {
	return s.repo.List(ctx)
}

func (s *Service) GetByID(ctx context.Context, id string) (Article, error) {
	id = strings.TrimSpace(id)
	if id == "" {
		return Article{}, errors.New("article id is required")
	}
	return s.repo.GetByID(ctx, id)
}

func (s *Service) Create(ctx context.Context, a Article) (Article, error) {
	a.Title = strings.TrimSpace(a.Title)
	a.Content = strings.TrimSpace(a.Content)
	a.Author = strings.TrimSpace(a.Author)

	if a.Title == "" {
		return Article{}, errors.New("article title is required")
	}
	if a.Content == "" {
		return Article{}, errors.New("article content is required")
	}
	if a.Author == "" {
		return Article{}, errors.New("author is required")
	}

	a.ID = newID()
	return s.repo.Create(ctx, a)
}

func (s *Service) Update(ctx context.Context, a Article) (Article, error) {
	a.ID = strings.TrimSpace(a.ID)
	a.Title = strings.TrimSpace(a.Title)
	a.Content = strings.TrimSpace(a.Content)
	a.Author = strings.TrimSpace(a.Author)

	if a.ID == "" {
		return Article{}, errors.New("article id is required")
	}
	if a.Title == "" {
		return Article{}, errors.New("article title is required")
	}
	if a.Content == "" {
		return Article{}, errors.New("article content is required")
	}
	if a.Author == "" {
		return Article{}, errors.New("author is required")
	}

	return s.repo.Update(ctx, a)
}

func (s *Service) Delete(ctx context.Context, id string) error {
	id = strings.TrimSpace(id)
	if id == "" {
		return errors.New("article id is required")
	}
	return s.repo.Delete(ctx, id)
}

func newID() string {
	buf := make([]byte, 8)
	_, _ = rand.Read(buf)
	return hex.EncodeToString(buf)
}
