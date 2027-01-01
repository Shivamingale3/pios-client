package tailnet

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	maxTimeout   = time.Minute
	maxBodyBytes = 1 << 20 // files get their own way in later, so a reply is never this big
)

type requestOptions struct {
	Method  string            `json:"method"`
	URL     string            `json:"url"`
	Headers map[string]string `json:"headers"`
	Body    string            `json:"body"`
	Timeout int64             `json:"timeoutMs"`
}

type requestReply struct {
	Status int    `json:"status"`
	Body   string `json:"body"`
}

// Request sends one request through Tailscale. Both sides are JSON: requestOptions and requestReply.
func Request(optionsJSON string) (string, error) {
	var options requestOptions
	if err := json.Unmarshal([]byte(optionsJSON), &options); err != nil {
		return "", errors.New("tailnet: bad request options")
	}
	target, err := url.Parse(options.URL)
	if err != nil || target.Host == "" || target.Scheme != "http" {
		return "", errors.New("tailnet: the address must start with http://") // Tailscale encrypts it
	}
	request, err := http.NewRequest(options.Method, target.String(), strings.NewReader(options.Body))
	if err != nil {
		return "", errors.New("tailnet: bad request")
	}
	for name, value := range options.Headers {
		request.Header.Set(name, value)
	}
	timeout := time.Duration(options.Timeout) * time.Millisecond
	if timeout <= 0 || timeout > maxTimeout {
		return "", errors.New("tailnet: bad timeout")
	}
	node, err := currentNode()
	if err != nil {
		return "", err
	}
	client := node.HTTPClient()
	client.Timeout = timeout
	return send(client, request)
}

func send(client *http.Client, request *http.Request) (string, error) {
	// A redirect could carry the login to another machine
	client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
	startedAt := time.Now()
	response, err := client.Do(request)
	if err != nil {
		logError("request failed: %T", err)
		return "", errors.New("tailnet: no answer")
	}
	defer response.Body.Close()
	body, err := io.ReadAll(io.LimitReader(response.Body, maxBodyBytes+1))
	if err != nil {
		return "", errors.New("tailnet: the answer was cut off")
	}
	if len(body) > maxBodyBytes {
		return "", errors.New("tailnet: the answer is too big")
	}
	logInfo("request: status=%d bytes=%d ms=%d", response.StatusCode, len(body), time.Since(startedAt).Milliseconds())
	encoded, err := json.Marshal(requestReply{Status: response.StatusCode, Body: string(body)})
	return string(encoded), err
}
