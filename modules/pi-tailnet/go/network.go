package tailnet

// Adapted from https://github.com/danReynolds/tailscale_dart (MIT, Copyright (c) 2026 Dan).
// Full license text: ../THIRD_PARTY_LICENSES.md

import (
	"encoding/json"
	"fmt"
	"net"
	"net/netip"
	"sync"

	"tailscale.com/net/netmon"
)

type networkSnapshot struct {
	DefaultInterface string             `json:"defaultInterface"`
	Interfaces       []networkInterface `json:"interfaces"`
}

type networkInterface struct {
	Name      string   `json:"name"`
	Index     int      `json:"index"`
	MTU       int      `json:"mtu"`
	Loopback  bool     `json:"loopback"`
	Addresses []string `json:"addresses"`
}

var (
	networkLock    sync.RWMutex
	knownNetworks  []netmon.Interface
	registerGetter sync.Once
)

// SetNetworks tells Tailscale which networks the phone has.
// Android stops Go from listing them itself, so Kotlin sends the list. iOS doesn't need this.
func SetNetworks(snapshotJSON string) error {
	var snapshot networkSnapshot
	if err := json.Unmarshal([]byte(snapshotJSON), &snapshot); err != nil {
		return fmt.Errorf("tailnet: bad network list: %w", err)
	}
	networks := make([]netmon.Interface, 0, len(snapshot.Interfaces))
	for _, source := range snapshot.Interfaces {
		networks = append(networks, toNetmonInterface(source))
	}
	networkLock.Lock()
	knownNetworks = networks
	networkLock.Unlock()
	registerGetter.Do(func() { netmon.RegisterInterfaceGetter(listNetworks) })
	logDebug("networks: count=%d", len(networks))
	SetDefaultNetwork(snapshot.DefaultInterface)
	return nil
}

// SetDefaultNetwork tells Tailscale which network the phone uses now, so a move between Wi-Fi and
// mobile data doesn't break the connection.
func SetDefaultNetwork(name string) {
	logDebug("networks: default=%s", name)
	setDefaultRoute(name)
	if node, err := currentNode(); err == nil {
		node.NetworkChanged()
	}
}

func listNetworks() ([]netmon.Interface, error) {
	networkLock.RLock()
	defer networkLock.RUnlock()
	return append([]netmon.Interface(nil), knownNetworks...), nil
}

func toNetmonInterface(source networkInterface) netmon.Interface {
	flags := net.FlagUp | net.FlagMulticast
	if source.Loopback {
		flags |= net.FlagLoopback
	} else {
		flags |= net.FlagBroadcast
	}
	addresses := []net.Addr{} // must not be nil, or netmon asks the blocked system call
	for _, text := range source.Addresses {
		address, err := netip.ParseAddr(text)
		if err != nil {
			logError("networks: skipped a bad address on %s", source.Name)
			continue
		}
		bits := address.BitLen()
		addresses = append(addresses, &net.IPNet{IP: address.AsSlice(), Mask: net.CIDRMask(bits, bits)})
	}
	return netmon.Interface{
		Interface: &net.Interface{Index: source.Index, MTU: source.MTU, Name: source.Name, Flags: flags},
		AltAddrs:  addresses,
	}
}
