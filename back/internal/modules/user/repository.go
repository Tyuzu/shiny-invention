package user

import (
	"context"
	"errors"
	"sync"
	"time"
)

var ErrNotFound = errors.New("user not found")

type Repository interface {
	List(ctx context.Context) ([]User, error)
	Create(ctx context.Context, u User) (User, error)
}

type MemoryRepository struct {
	mu    sync.RWMutex
	items []User
}

func NewMemoryRepository() *MemoryRepository {
	return &MemoryRepository{items: []User{}}
}

func (r *MemoryRepository) List(ctx context.Context) ([]User, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()

	out := make([]User, len(r.items))
	copy(out, r.items)
	return out, nil
}

func (r *MemoryRepository) Create(ctx context.Context, u User) (User, error) {
	r.mu.Lock()
	defer r.mu.Unlock()

	if u.CreatedAt.IsZero() {
		u.CreatedAt = time.Now().UTC()
	}
	r.items = append(r.items, u)
	return u, nil
}
