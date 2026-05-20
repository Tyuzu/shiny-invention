package article

import (
	"context"
	"errors"
	"sync"
	"time"
)

var ErrNotFound = errors.New("article not found")

type Repository interface {
	List(ctx context.Context) ([]Article, error)
	GetByID(ctx context.Context, id string) (Article, error)
	Create(ctx context.Context, a Article) (Article, error)
	Update(ctx context.Context, a Article) (Article, error)
	Delete(ctx context.Context, id string) error
}

type MemoryRepository struct {
	mu    sync.RWMutex
	items map[string]Article
}

func NewMemoryRepository() *MemoryRepository {
	return &MemoryRepository{items: make(map[string]Article)}
}

func (r *MemoryRepository) List(ctx context.Context) ([]Article, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	out := make([]Article, 0, len(r.items))
	for _, article := range r.items {
		out = append(out, article)
	}
	return out, nil
}

func (r *MemoryRepository) GetByID(ctx context.Context, id string) (Article, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	article, exists := r.items[id]
	if !exists {
		return Article{}, ErrNotFound
	}
	return article, nil
}

func (r *MemoryRepository) Create(ctx context.Context, a Article) (Article, error) {
	r.mu.Lock()
	defer r.mu.Unlock()

	if a.CreatedAt.IsZero() {
		a.CreatedAt = time.Now().UTC()
	}
	a.UpdatedAt = time.Now().UTC()
	r.items[a.ID] = a
	return a, nil
}

func (r *MemoryRepository) Update(ctx context.Context, a Article) (Article, error) {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.items[a.ID]; !exists {
		return Article{}, ErrNotFound
	}

	a.UpdatedAt = time.Now().UTC()
	r.items[a.ID] = a
	return a, nil
}

func (r *MemoryRepository) Delete(ctx context.Context, id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if _, exists := r.items[id]; !exists {
		return ErrNotFound
	}

	delete(r.items, id)
	return nil
}
