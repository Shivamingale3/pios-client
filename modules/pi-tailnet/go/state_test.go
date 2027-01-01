package tailnet

import (
	"bytes"
	"encoding/base64"
	"errors"
	"os"
	"path/filepath"
	"testing"

	"tailscale.com/ipn"
)

var testKey = base64.StdEncoding.EncodeToString(bytes.Repeat([]byte{7}, stateKeySize))

func TestStateIsEncryptedAndComesBack(t *testing.T) {
	folder := t.TempDir()
	state, err := openState(folder, testKey)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := state.ReadState("a"); !errors.Is(err, ipn.ErrStateNotExist) {
		t.Errorf("got %v", err)
	}
	for id, value := range map[ipn.StateKey]string{"a": "private-node-key", "b": "x"} {
		if err := state.WriteState(id, []byte(value)); err != nil {
			t.Fatal(err)
		}
	}
	if err := state.WriteState("b", nil); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(folder, stateFileName)
	sealed, err := os.ReadFile(path)
	if err != nil || bytes.Contains(sealed, []byte("private-node-key")) || bytes.Contains(sealed, []byte("cHJpdmF0ZS1")) {
		t.Errorf("the file must not show the login: %v", err)
	}
	again, err := openState(folder, testKey)
	if err != nil {
		t.Fatal(err)
	}
	if value, err := again.ReadState("a"); err != nil || string(value) != "private-node-key" {
		t.Errorf("got %q, %v", value, err)
	}
	if _, err := again.ReadState("b"); !errors.Is(err, ipn.ErrStateNotExist) {
		t.Errorf("a removed value must stay away: %v", err)
	}
	otherKey := base64.StdEncoding.EncodeToString(make([]byte, stateKeySize))
	for _, key := range []string{otherKey, "", "short", "!"} {
		if _, err := openState(folder, key); err == nil {
			t.Errorf("key %q must not open it", key)
		}
	}
	for range 2 { // removing it twice is fine
		if err := Forget(folder); err != nil {
			t.Error(err)
		}
	}
	if _, err := os.Stat(path); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("got %v", err)
	}
}

func TestStateFailures(t *testing.T) {
	folder := t.TempDir()
	state, err := openState(folder, testKey)
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(state.path, state.cipher.Seal(nil, nil, []byte("not json"), nil), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := openState(folder, testKey); err == nil {
		t.Error("damaged content must fail")
	}
	if err := os.Remove(state.path); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(state.path, 0o700); err != nil {
		t.Fatal(err)
	}
	if _, err := openState(folder, testKey); err == nil {
		t.Error("an unreadable file must fail")
	}
	state.path = filepath.Join(folder, "missing", "file")
	if err := state.WriteState("a", []byte("x")); err == nil {
		t.Error("a missing folder must fail")
	}
}
