package auth

import (
	"encoding/json"
	"net/http"

	"allpro/internal/modules/user"
	"allpro/internal/platform/deps"
	"allpro/internal/shared/response"

	"github.com/julienschmidt/httprouter"
)

type Handler struct {
	service *Service
	deps    *deps.Dependencies
}

func NewHandler(d *deps.Dependencies) *Handler {
	userRepo := user.NewMemoryRepository()
	return &Handler{service: NewService(userRepo), deps: d}
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request, _ httprouter.Params) {
	var req loginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		response.Error(w, http.StatusBadRequest, "invalid json")
		return
	}

	loginResp, err := h.service.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		response.Error(w, http.StatusBadRequest, err.Error())
		return
	}

	response.JSON(w, http.StatusOK, loginResp)
}
