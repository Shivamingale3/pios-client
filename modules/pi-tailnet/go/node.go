// Package tailnet runs a small Tailscale node inside the mobile app.
// Only simple types are exported, because gomobile turns this API into Swift and Kotlin.
package tailnet

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"sync"
	"time"

	"tailscale.com/envknob"
	"tailscale.com/ipn"
	"tailscale.com/ipn/ipnstate"
	"tailscale.com/tsnet"
)

const statusTimeout = 5 * time.Second

var errNotStarted = errors.New("tailnet: not started")

// tailscaleNode is the part of tsnet.Server we use, so tests can replace it.
type tailscaleNode interface {
	Start() error
	Close() error
	HTTPClient() *http.Client
	Status(ctx context.Context) (*ipnstate.Status, error)
	NetworkChanged()
}

// embeddedNode is the real Tailscale node.
type embeddedNode struct{ *tsnet.Server }

func (node embeddedNode) Status(ctx context.Context) (*ipnstate.Status, error) {
	client, err := node.LocalClient()
	if err != nil {
		return nil, err
	}
	return client.StatusWithoutPeers(ctx)
}

// NetworkChanged makes Tailscale look at the phone's networks again.
func (node embeddedNode) NetworkChanged() {
	if monitor, ok := node.Sys().NetMon.GetOK(); ok {
		monitor.InjectEvent()
	}
}

var (
	nodeLock    sync.Mutex
	runningNode tailscaleNode
	newNode     = newEmbeddedNode
)

func newEmbeddedNode(stateDir string, state ipn.StateStore, options startOptions) tailscaleNode {
	// Keep Tailscale's diagnostic logs on the phone
	envknob.SetNoLogsNoSupport()
	// Phones have no default log folder, and Tailscale crashes without one
	envknob.Setenv("TS_LOGS_DIR", stateDir)
	return embeddedNode{&tsnet.Server{
		Dir:      stateDir,
		Store:    state,
		Hostname: options.Hostname,
		AuthKey:  options.AuthKey,
		// Empty means Tailscale's own. Only test builds set another one.
		ControlURL: options.ControlURL,
		Logf:       func(format string, args ...any) { logDebug("engine: "+format, args...) },
		// Tailscale prints the login link here. The link is a secret, so it is never logged.
		UserLogf: func(string, ...any) {},
	}}
}

type startOptions struct {
	Hostname   string `json:"hostname"`
	AuthKey    string `json:"authKey"`
	StateKey   string `json:"stateKey"`
	ControlURL string `json:"controlUrl"`
}

// Start turns the node on. optionsJSON holds startOptions: the key is only needed the first time,
// and stateKey opens the saved login, which never touches the disk unencrypted.
func Start(stateDir, optionsJSON string) error {
	nodeLock.Lock()
	defer nodeLock.Unlock()
	if runningNode != nil {
		logDebug("start: already running")
		return nil
	}
	if stateDir == "" {
		return errors.New("tailnet: stateDir is empty")
	}
	var options startOptions
	if err := json.Unmarshal([]byte(optionsJSON), &options); err != nil {
		return errors.New("tailnet: bad start options") // the cause could quote a key
	}
	state, err := openState(stateDir, options.StateKey)
	if err != nil {
		logError("start: %v", err)
		return err
	}
	logInfo("start: withKey=%t", options.AuthKey != "")
	node := newNode(stateDir, state, options)
	if err := node.Start(); err != nil {
		logError("start failed: %v", err)
		return errors.Join(err, node.Close())
	}
	runningNode = node
	return nil
}

// Stop turns the node off but keeps the login for next time.
func Stop() error {
	nodeLock.Lock()
	defer nodeLock.Unlock()
	if runningNode == nil {
		return nil
	}
	logInfo("stop")
	err := runningNode.Close()
	runningNode = nil
	return err
}

func currentNode() (tailscaleNode, error) {
	nodeLock.Lock()
	defer nodeLock.Unlock()
	if runningNode == nil {
		return nil, errNotStarted
	}
	return runningNode, nil
}

// Forget turns the node off and removes the saved login, so the next start needs a new key.
func Forget(stateDir string) error {
	return errors.Join(Stop(), removeState(stateDir))
}

// Status returns the connection state, such as Starting, NeedsLogin or Running.
func Status() (string, error) {
	node, err := currentNode()
	if err != nil {
		return "", err
	}
	ctx, cancel := context.WithTimeout(context.Background(), statusTimeout)
	defer cancel()
	status, err := node.Status(ctx)
	if err != nil {
		logError("status failed: %v", err)
		return "", err
	}
	logDebug("status: %s", status.BackendState)
	return status.BackendState, nil
}
