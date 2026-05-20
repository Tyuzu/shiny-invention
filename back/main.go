package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"allpro/internal/app"
	"allpro/internal/bootstrap"
	"allpro/internal/platform/deps"
)

func main() {
	cfg := bootstrap.LoadConfig()

	logger := bootstrap.NewLogger(cfg)
	logger.Info("starting application", "env", cfg.AppEnv, "addr", cfg.HTTPAddr)

	resources := bootstrap.InitInfra(cfg, logger)
	defer resources.Close()

	router := bootstrap.NewRouter()
	bootstrap.RegisterMiddleware(router, cfg, logger)

	bundle := &deps.Dependencies{
		Config: cfg,
		Logger: logger,
		DB:     resources.DB,
		Cache:  resources.Cache,
	}

	app.RegisterRoutes(router, bundle)

	server := bootstrap.NewServer(cfg, router)

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	errCh := make(chan error, 1)
	go func() {
		errCh <- server.ListenAndServe()
	}()

	select {
	case <-ctx.Done():
		logger.Info("shutdown signal received")
	case err := <-errCh:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("server failed", "error", err)
			os.Exit(1)
		}
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), cfg.ShutdownTimeout)
	defer cancel()

	if err := server.Shutdown(shutdownCtx); err != nil {
		logger.Error("shutdown failed", "error", err)
	}

	logger.Info("stopped")
}
