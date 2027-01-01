Pod::Spec.new do |s|
  s.name           = 'PiTailnet'
  s.version        = '0.0.1'
  s.summary        = 'Tailscale inside the PiOS app'
  s.homepage       = 'https://github.com/Shivamingale3/pios-client'
  s.author         = 'Shivamingale3'
  s.license        = { :type => 'Private' }
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.swift_version  = '5.9'
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # The Go library, built by scripts/build-go.sh
  s.vendored_frameworks = 'Tailnet.xcframework'
  s.libraries = 'resolv'
  s.source_files = '*.swift'
end
