package health

import (
	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func RegisterRoutes(router *httprouter.Router, d *deps.Dependencies) {
	h := NewHandler(d)
	router.GET("/health/live", h.Live)
	router.GET("/health/ready", h.Ready)
}
