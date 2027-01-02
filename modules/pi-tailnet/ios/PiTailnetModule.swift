import ExpoModulesCore
import Network
import Tailnet

/// Passes calls from JavaScript to the Go library. All real work happens in Go.
public class PiTailnetModule: Module {
  private var networkWatcher: NWPathMonitor?

  public func definition() -> ModuleDefinition {
    Name("PiTailnet")

    AsyncFunction("start") { (options: String, logLevel: String) in
      TailnetSetLogLevel(logLevel)
      let folder = try stateFolder()
      try callGo { TailnetStart(folder, options, &$0) }
      self.watchNetworks()
    }

    AsyncFunction("status") { () -> String in
      try callGo { TailnetStatus(&$0) }
    }

    AsyncFunction("request") { (options: String) -> String in
      try callGo { TailnetRequest(options, &$0) }
    }

    AsyncFunction("forget") {
      let folder = try stateFolder()
      try callGo { TailnetForget(folder, &$0) }
    }

    Function("hasFolder") { () -> Bool in
      FileManager.default.fileExists(atPath: try stateFolderPlace().path)
    }

    // Counts while the phone sleeps, and the person can't change it
    Function("uptime") { () -> Double in
      Double(clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW)) / 1_000_000
    }

    OnDestroy {
      self.networkWatcher?.cancel()
    }
  }

  /// Tells Go whenever the phone moves between Wi-Fi and mobile data.
  private func watchNetworks() {
    guard networkWatcher == nil else { return }
    let watcher = NWPathMonitor()
    watcher.pathUpdateHandler = { path in
      TailnetSetDefaultNetwork(path.availableInterfaces.first?.name ?? "")
    }
    watcher.start(queue: DispatchQueue(label: "pi-tailnet.networks"))
    networkWatcher = watcher
  }
}

/// Go reports failures through an error pointer; this turns them into Swift errors.
@discardableResult
private func callGo<Result>(_ call: (inout NSError?) -> Result) throws -> Result {
  var failure: NSError?
  let result = call(&failure)
  if let failure { throw failure }
  return result
}

private func stateFolderPlace() throws -> URL {
  let support = try FileManager.default.url(
    for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
  return support.appendingPathComponent("tailnet", isDirectory: true)
}

/// Makes the private folder that keeps the encrypted login, and leaves it out of iCloud backups.
private func stateFolder() throws -> String {
  var folder = try stateFolderPlace()
  try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
  var values = URLResourceValues()
  values.isExcludedFromBackup = true
  try folder.setResourceValues(values)
  return folder.path
}
