package bootstrap

import (
	"net/http"

	"github.com/julienschmidt/httprouter"
)

func NewServer(cfg Config, router *httprouter.Router) *http.Server {
	handler := NewHandler(cfg, nil, router)
	return &http.Server{
		Addr:         cfg.HTTPAddr,
		Handler:      handler,
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
		IdleTimeout:  cfg.IdleTimeout,
	}
}
