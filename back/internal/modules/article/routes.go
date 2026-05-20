package article

import (
	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func RegisterRoutes(router *httprouter.Router, d *deps.Dependencies) {
	h := NewHandler(d)
	router.GET("/api/v1/articles", h.List)
	router.POST("/api/v1/articles", h.Create)
	router.GET("/api/v1/articles/:id", h.GetByID)
	router.PUT("/api/v1/articles/:id", h.Update)
	router.DELETE("/api/v1/articles/:id", h.Delete)
}
