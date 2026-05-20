package deps

import (
	"log/slog"

	"allpro/internal/bootstrap"
)

type Dependencies struct {
	Config       bootstrap.Config
	Logger       *slog.Logger
	DB           bootstrap.Database
	Cache        bootstrap.Cache
	MessageQueue bootstrap.MessageQueue
}
