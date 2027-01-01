//go:build android || darwin

package tailnet

import "tailscale.com/net/netmon"

func setDefaultRoute(name string) { netmon.UpdateLastKnownDefaultRouteInterface(name) }
