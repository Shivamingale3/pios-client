package tailnet

import (
	"crypto/aes"
	"crypto/cipher"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sync"

	"tailscale.com/atomicfile"
	"tailscale.com/ipn"
)

const (
	stateFileName = "login.enc"
	stateKeySize  = 32
)

// encryptedState keeps this phone's Tailscale login in one encrypted file. The key for it stays in
// the phone's Keychain or Keystore.
type encryptedState struct {
	lock   sync.Mutex
	path   string
	cipher cipher.AEAD
	values map[ipn.StateKey][]byte
}

func openState(folder, keyText string) (*encryptedState, error) {
	aead, err := newCipher(keyText)
	if err != nil {
		return nil, err
	}
	state := &encryptedState{path: filepath.Join(folder, stateFileName), cipher: aead, values: map[ipn.StateKey][]byte{}}
	sealed, err := os.ReadFile(state.path)
	if errors.Is(err, os.ErrNotExist) {
		return state, nil
	}
	if err != nil {
		return nil, fmt.Errorf("tailnet: read the saved login: %w", err)
	}
	plain, err := aead.Open(nil, nil, sealed, nil)
	if err != nil {
		return nil, errors.New("tailnet: the saved login can't be opened with this key")
	}
	if err := json.Unmarshal(plain, &state.values); err != nil {
		return nil, errors.New("tailnet: the saved login is damaged")
	}
	return state, nil
}

func newCipher(keyText string) (cipher.AEAD, error) {
	key, textErr := base64.StdEncoding.DecodeString(keyText)
	block, keyErr := aes.NewCipher(key)
	if textErr != nil || keyErr != nil || len(key) != stateKeySize {
		return nil, errors.New("tailnet: the state key must be 32 bytes in base64")
	}
	return cipher.NewGCMWithRandomNonce(block)
}

func removeState(folder string) error {
	err := os.Remove(filepath.Join(folder, stateFileName))
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return err
}

// ReadState is called by Tailscale.
func (state *encryptedState) ReadState(id ipn.StateKey) ([]byte, error) {
	state.lock.Lock()
	defer state.lock.Unlock()
	value, found := state.values[id]
	if !found {
		return nil, ipn.ErrStateNotExist
	}
	return append([]byte(nil), value...), nil
}

// WriteState is called by Tailscale. A nil value removes the entry.
func (state *encryptedState) WriteState(id ipn.StateKey, value []byte) error {
	state.lock.Lock()
	defer state.lock.Unlock()
	if value == nil {
		delete(state.values, id)
	} else {
		state.values[id] = append([]byte(nil), value...)
	}
	plain, err := json.Marshal(state.values)
	if err == nil {
		err = atomicfile.WriteFile(state.path, state.cipher.Seal(nil, nil, plain, nil), 0o600)
	}
	return err
}
