package auth

import (
	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func RegisterRoutes(router *httprouter.Router, d *deps.Dependencies) {
	h := NewHandler(d)
	router.POST("/api/v1/auth/login", h.Login)
}
