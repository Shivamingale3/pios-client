package tailnet

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func requestJSON(t *testing.T, options requestOptions) string {
	t.Helper()
	if options.Timeout == 0 {
		options.Timeout = 5000
	}
	encoded, err := json.Marshal(options)
	if err != nil {
		t.Fatal(err)
	}
	return string(encoded)
}

func TestRequest(t *testing.T) {
	startFake(t)
	page := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/cut": // promises more than it sends
			w.Header().Set("Content-Length", "100")
		case "/big":
			w.Write([]byte(strings.Repeat("x", maxBodyBytes+1)))
		case "/away":
			http.Redirect(w, r, "/elsewhere", http.StatusFound)
		default:
			sent, _ := io.ReadAll(r.Body)
			w.WriteHeader(http.StatusTeapot)
			w.Write([]byte(r.Method + " " + r.Header.Get("Authorization") + " " + string(sent)))
		}
	}))
	defer page.Close()

	got, err := Request(requestJSON(t, requestOptions{
		Method: "POST", URL: page.URL, Headers: map[string]string{"Authorization": "Bearer x"}, Body: "hi",
	}))
	if err != nil || got != `{"status":418,"body":"POST Bearer x hi"}` {
		t.Errorf("got %s, %v", got, err)
	}
	if got, err := Request(requestJSON(t, requestOptions{Method: "GET", URL: page.URL + "/away"})); err != nil || !strings.HasPrefix(got, `{"status":302`) {
		t.Errorf("a redirect must not be followed: %s, %v", got, err)
	}
	for _, address := range []string{"", "ftp://pi", "https://pi", "http://", "://", page.URL + "/cut", page.URL + "/big", "http://127.0.0.1:1"} {
		if _, err := Request(requestJSON(t, requestOptions{Method: "GET", URL: address})); err == nil {
			t.Errorf("%q must fail", address)
		}
	}
	for _, options := range []string{"", requestJSON(t, requestOptions{Method: "B AD", URL: page.URL}), requestJSON(t, requestOptions{Method: "GET", URL: page.URL, Timeout: -1})} {
		if _, err := Request(options); err == nil {
			t.Errorf("%q must fail", options)
		}
	}
	if err := Stop(); err != nil {
		t.Fatal(err)
	}
	if _, err := Request(requestJSON(t, requestOptions{Method: "GET", URL: page.URL})); !errors.Is(err, errNotStarted) {
		t.Errorf("got %v", err)
	}
}
