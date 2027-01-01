//go:build !android && !darwin

package tailnet

// Laptops and CI find the default route by themselves.
func setDefaultRoute(string) {}
