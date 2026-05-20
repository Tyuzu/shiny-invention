package user

import (
	"encoding/json"
	"net/http"
	"time"

	"allpro/internal/platform/deps"
	"allpro/internal/shared/response"

	"github.com/julienschmidt/httprouter"
)

type Handler struct {
	service *Service
	deps    *deps.Dependencies
}

func NewHandler(d *deps.Dependencies) *Handler {
	repo := NewMemoryRepository()
	service := NewService(repo)
	return &Handler{service: service, deps: d}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request, _ httprouter.Params) {
	items, err := h.service.List(r.Context())
	if err != nil {
		response.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	response.JSON(w, http.StatusOK, map[string]any{"items": items})
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request, _ httprouter.Params) {
	var input User
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		response.Error(w, http.StatusBadRequest, "invalid json")
		return
	}
	created, err := h.service.Create(r.Context(), input)
	if err != nil {
		response.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	response.JSON(w, http.StatusCreated, created)
}

func (h *Handler) GetCurrentUser(w http.ResponseWriter, r *http.Request, _ httprouter.Params) {
	// Demo implementation - returns a dummy user
	// In a real app, this would extract user info from the JWT token
	demoUser := User{
		ID:        "1",
		Email:     "demo@example.com",
		Name:      "Demo User",
		CreatedAt: time.Now().UTC(),
	}
	response.JSON(w, http.StatusOK, demoUser)
}
