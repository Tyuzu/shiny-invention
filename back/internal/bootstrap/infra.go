package bootstrap

import (
	"context"
	"log/slog"
	"time"
)

// Database defines the interface for database operations
type Database interface {
	Ping(context.Context) error
	Close() error
}

// Cache defines the interface for cache operations
type Cache interface {
	Get(context.Context, string) (interface{}, error)
	Set(context.Context, string, interface{}, time.Duration) error
	Del(context.Context, ...string) error
	Ping(context.Context) error
	Close() error
}

// MessageQueue defines the interface for message queue operations
type MessageQueue interface {
	Publish(context.Context, string, []byte) error
	Subscribe(context.Context, string) (<-chan []byte, error)
	Ping(context.Context) error
	Close() error
}

// noopDatabase is a no-op implementation of Database
type noopDatabase struct{}

func (noopDatabase) Ping(context.Context) error { return nil }
func (noopDatabase) Close() error               { return nil }

// noopCache is a no-op implementation of Cache
type noopCache struct{}

func (noopCache) Get(context.Context, string) (interface{}, error)              { return nil, nil }
func (noopCache) Set(context.Context, string, interface{}, time.Duration) error { return nil }
func (noopCache) Del(context.Context, ...string) error                          { return nil }
func (noopCache) Ping(context.Context) error                                    { return nil }
func (noopCache) Close() error                                                  { return nil }

// noopMessageQueue is a no-op implementation of MessageQueue
type noopMessageQueue struct{}

func (noopMessageQueue) Publish(context.Context, string, []byte) error { return nil }
func (noopMessageQueue) Subscribe(context.Context, string) (<-chan []byte, error) {
	return make(chan []byte), nil
}
func (noopMessageQueue) Ping(context.Context) error { return nil }
func (noopMessageQueue) Close() error               { return nil }

type Resources struct {
	DB           Database
	Cache        Cache
	MessageQueue MessageQueue
}

func InitInfra(cfg Config, logger *slog.Logger) Resources {
	res := Resources{}

	if cfg.DatabaseEnabled {
		res.DB = noopDatabase{}
		logger.Debug("database initialized")
	}
	if cfg.RedisEnabled {
		res.Cache = noopCache{}
		logger.Debug("redis cache initialized")
	}
	if cfg.NatsEnabled {
		res.MessageQueue = noopMessageQueue{}
		logger.Debug("nats message queue initialized")
	}

	return res
}

func (r Resources) Close() error {
	var lastErr error
	if r.DB != nil {
		if err := r.DB.Close(); err != nil {
			lastErr = err
		}
	}
	if r.Cache != nil {
		if err := r.Cache.Close(); err != nil {
			lastErr = err
		}
	}
	if r.MessageQueue != nil {
		if err := r.MessageQueue.Close(); err != nil {
			lastErr = err
		}
	}
	return lastErr
}

func (r Resources) Health(ctx context.Context) bool {
	if r.DB != nil {
		if err := r.DB.Ping(ctx); err != nil {
			return false
		}
	}
	if r.Cache != nil {
		if err := r.Cache.Ping(ctx); err != nil {
			return false
		}
	}
	if r.MessageQueue != nil {
		if err := r.MessageQueue.Ping(ctx); err != nil {
			return false
		}
	}
	return true
}

func (r Resources) String() string {
	return "Resources{database: optional, cache: optional, timeout: " + time.Second.String() + "}"
}
