package app

import (
	"allpro/internal/modules/article"
	"allpro/internal/modules/auth"
	"allpro/internal/modules/health"
	"allpro/internal/modules/user"
	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func RegisterRoutes(router *httprouter.Router, d *deps.Dependencies) {
	health.RegisterRoutes(router, d)
	auth.RegisterRoutes(router, d)
	user.RegisterRoutes(router, d)
	article.RegisterRoutes(router, d)
}
