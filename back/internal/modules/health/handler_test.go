package health

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"allpro/internal/platform/deps"

	"github.com/julienschmidt/httprouter"
)

func TestLive(t *testing.T) {
	h := NewHandler(&deps.Dependencies{})
	req := httptest.NewRequest(http.MethodGet, "/health/live", nil)
	rec := httptest.NewRecorder()

	var po httprouter.Params

	h.Live(rec, req, po)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}
}
