package article

import (
	"encoding/json"
	"net/http"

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

func (h *Handler) GetByID(w http.ResponseWriter, r *http.Request, ps httprouter.Params) {
	id := ps.ByName("id")
	if id == "" {
		response.Error(w, http.StatusBadRequest, "article id is required")
		return
	}

	article, err := h.service.GetByID(r.Context(), id)
	if err != nil {
		if err == ErrNotFound {
			response.Error(w, http.StatusNotFound, "article not found")
			return
		}
		response.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	response.JSON(w, http.StatusOK, article)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request, _ httprouter.Params) {
	var input Article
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

func (h *Handler) Update(w http.ResponseWriter, r *http.Request, ps httprouter.Params) {
	id := ps.ByName("id")
	if id == "" {
		response.Error(w, http.StatusBadRequest, "article id is required")
		return
	}

	var input Article
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		response.Error(w, http.StatusBadRequest, "invalid json")
		return
	}

	input.ID = id
	updated, err := h.service.Update(r.Context(), input)
	if err != nil {
		if err == ErrNotFound {
			response.Error(w, http.StatusNotFound, "article not found")
			return
		}
		response.Error(w, http.StatusBadRequest, err.Error())
		return
	}
	response.JSON(w, http.StatusOK, updated)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request, ps httprouter.Params) {
	id := ps.ByName("id")
	if id == "" {
		response.Error(w, http.StatusBadRequest, "article id is required")
		return
	}

	err := h.service.Delete(r.Context(), id)
	if err != nil {
		if err == ErrNotFound {
			response.Error(w, http.StatusNotFound, "article not found")
			return
		}
		response.Error(w, http.StatusInternalServerError, err.Error())
		return
	}
	response.JSON(w, http.StatusOK, map[string]string{"message": "article deleted"})
}
