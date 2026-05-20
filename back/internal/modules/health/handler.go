package health

import (
	"net/http"

	"allpro/internal/platform/deps"
	"allpro/internal/shared/response"

	"github.com/julienschmidt/httprouter"
)

type Handler struct {
	d *deps.Dependencies
}

func NewHandler(d *deps.Dependencies) *Handler {
	return &Handler{d: d}
}

func (h *Handler) Live(w http.ResponseWriter, r *http.Request, po httprouter.Params) {
	response.JSON(w, http.StatusOK, map[string]any{
		"status": "ok",
	})
}

func (h *Handler) Ready(w http.ResponseWriter, r *http.Request, po httprouter.Params) {
	if h.d.DB != nil {
		if err := h.d.DB.Ping(r.Context()); err != nil {
			response.Error(w, http.StatusServiceUnavailable, "database unavailable")
			return
		}
	}
	if h.d.Cache != nil {
		if err := h.d.Cache.Ping(r.Context()); err != nil {
			response.Error(w, http.StatusServiceUnavailable, "cache unavailable")
			return
		}
	}
	response.JSON(w, http.StatusOK, map[string]any{
		"status": "ready",
	})
}
