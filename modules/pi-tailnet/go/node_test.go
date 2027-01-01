package tailnet

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"tailscale.com/ipn"
	"tailscale.com/ipn/ipnstate"
)

// fakeNode stands in for Tailscale, so most tests need no network.
type fakeNode struct {
	startErr, statusErr error
	closed, moved       int
}

func (node *fakeNode) Start() error             { return node.startErr }
func (node *fakeNode) Close() error             { node.closed++; return nil }
func (node *fakeNode) NetworkChanged()          { node.moved++ }
func (node *fakeNode) HTTPClient() *http.Client { return &http.Client{} }
func (node *fakeNode) Status(context.Context) (*ipnstate.Status, error) {
	if node.statusErr != nil {
		return nil, node.statusErr
	}
	return &ipnstate.Status{BackendState: "NeedsLogin"}, nil
}

// useNode makes Start use the given node, and cleans up after the test.
func useNode(t *testing.T, node tailscaleNode) {
	t.Helper()
	SetLogLevel("debug")
	original := newNode
	newNode = func(string, ipn.StateStore, startOptions) tailscaleNode { return node }
	t.Cleanup(func() {
		newNode = original
		if err := Stop(); err != nil {
			t.Error(err)
		}
	})
}

var goodOptions = `{"hostname":"phone","stateKey":"` + testKey + `"}`

func startFake(t *testing.T) *fakeNode {
	t.Helper()
	node := &fakeNode{}
	useNode(t, node)
	if err := Start(t.TempDir(), goodOptions); err != nil {
		t.Fatal(err)
	}
	return node
}

func TestStartTwiceKeepsOneNodeAndStopCloses(t *testing.T) {
	node := startFake(t)
	if err := Start(t.TempDir(), goodOptions); err != nil {
		t.Fatal(err)
	}
	SetDefaultNetwork("wifi0")
	if node.moved != 1 {
		t.Errorf("moved=%d", node.moved)
	}
	if err := Stop(); err != nil || node.closed != 1 {
		t.Fatalf("err=%v closed=%d", err, node.closed)
	}
}

func TestStartFailures(t *testing.T) {
	node := &fakeNode{startErr: errors.New("boom")}
	useNode(t, node)
	for _, bad := range [][2]string{{"", goodOptions}, {t.TempDir(), "{"}, {t.TempDir(), "{}"}} {
		if err := Start(bad[0], bad[1]); err == nil {
			t.Errorf("%q must fail", bad)
		}
	}
	if err := Start(t.TempDir(), goodOptions); !errors.Is(err, node.startErr) || node.closed != 1 {
		t.Errorf("err=%v closed=%d", err, node.closed)
	}
	if _, err := Status(); !errors.Is(err, errNotStarted) {
		t.Errorf("a failed start must not leave a node: %v", err)
	}
}

func TestStatus(t *testing.T) {
	node := startFake(t)
	got, err := Status()
	if err != nil || got != "NeedsLogin" {
		t.Fatalf("got %s, %v", got, err)
	}
	node.statusErr = errors.New("boom")
	if _, err := Status(); !errors.Is(err, node.statusErr) {
		t.Errorf("got %v", err)
	}
}

// Runs the real Tailscale engine against a login server that always refuses.
func TestEmbeddedNode(t *testing.T) {
	SetLogLevel("debug")
	refusing := httptest.NewServer(http.NotFoundHandler())
	defer refusing.Close()
	stateDir := t.TempDir()
	node := newEmbeddedNode(stateDir, newTestState(t, stateDir), startOptions{Hostname: "phone", ControlURL: refusing.URL}).(embeddedNode)
	if got := os.Getenv("TS_LOGS_DIR"); got != stateDir {
		t.Errorf("log folder is %q, so phones would crash", got)
	}
	if err := node.Start(); err != nil {
		t.Fatal(err)
	}
	defer node.Close()
	status, err := node.Status(t.Context())
	if err != nil || status.BackendState == "Running" {
		t.Fatalf("status=%v err=%v", status, err)
	}

	node.NetworkChanged()

	// A file where the folder should be: the engine can't start
	file := filepath.Join(t.TempDir(), "file")
	if err := os.WriteFile(file, nil, 0o600); err != nil {
		t.Fatal(err)
	}
	broken := newEmbeddedNode(file, newTestState(t, t.TempDir()), startOptions{}).(embeddedNode)
	if _, err := broken.Status(t.Context()); err == nil {
		t.Error("a broken folder must fail")
	}
}

func newTestState(t *testing.T, folder string) ipn.StateStore {
	t.Helper()
	state, err := openState(folder, testKey)
	if err != nil {
		t.Fatal(err)
	}
	return state
}
