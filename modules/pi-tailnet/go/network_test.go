package tailnet

import (
	"net"
	"testing"
)

func TestSetNetworks(t *testing.T) {
	SetLogLevel("debug")
	if err := SetNetworks("not json"); err == nil {
		t.Error("bad JSON must fail")
	}
	err := SetNetworks(`{"defaultInterface":"wlan0","interfaces":[
		{"name":"lo","index":1,"mtu":65536,"loopback":true,"addresses":["127.0.0.1"]},
		{"name":"wlan0","index":2,"mtu":1500,"addresses":["192.0.2.7","fe80::1%wlan0","nonsense"]},
		{"name":"empty","index":3,"mtu":1500}]}`)
	if err != nil {
		t.Fatal(err)
	}
	networks, err := listNetworks()
	if err != nil || len(networks) != 3 {
		t.Fatalf("got %v, %v", networks, err)
	}
	if !networks[0].IsLoopback() || networks[1].IsLoopback() {
		t.Error("only lo is the loopback")
	}
	addresses := networks[1].AltAddrs
	if len(addresses) != 2 || addresses[0].String() != "192.0.2.7/32" || addresses[1].(*net.IPNet).IP.String() != "fe80::1" {
		t.Errorf("addresses: %v", addresses)
	}
	if networks[2].AltAddrs == nil {
		t.Error("no addresses must be an empty list, not nil")
	}
}
