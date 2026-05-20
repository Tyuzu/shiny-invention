package bootstrap

import (
	"log/slog"
	"os"
	"strings"
)

func NewLogger(cfg Config) *slog.Logger {
	level := new(slog.LevelVar)

	switch strings.ToLower(cfg.LogLevel) {
	case "debug":
		level.Set(slog.LevelDebug)
	case "warn":
		level.Set(slog.LevelWarn)
	case "error":
		level.Set(slog.LevelError)
	default:
		level.Set(slog.LevelInfo)
	}

	handlerOpts := &slog.HandlerOptions{
		Level:     level,
		AddSource: cfg.AppEnv != "production",
	}

	if cfg.AppEnv == "production" {
		return slog.New(slog.NewJSONHandler(os.Stdout, handlerOpts))
	}

	return slog.New(slog.NewTextHandler(os.Stdout, handlerOpts))
}
