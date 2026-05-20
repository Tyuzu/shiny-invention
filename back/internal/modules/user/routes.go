package user

import (
	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func RegisterRoutes(router *httprouter.Router, d *deps.Dependencies) {
	h := NewHandler(d)
	router.GET("/api/v1/users", h.List)
	router.POST("/api/v1/users", h.Create)
	router.GET("/api/v1/users/me", h.GetCurrentUser)
}
