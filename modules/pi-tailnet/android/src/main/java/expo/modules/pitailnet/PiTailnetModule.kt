package expo.modules.pitailnet

import android.content.Context
import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.os.SystemClock
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.pitailnet.tailnet.Tailnet
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** Passes calls from JavaScript to the Go library. All real work happens in Go. */
class PiTailnetModule : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val stateFolderPlace
    get() = File(context.noBackupFilesDir, "tailnet")

  private val stateFolder
    get() = stateFolderPlace.apply { mkdirs() }.path

  private var networkWatcher: ConnectivityManager.NetworkCallback? = null

  override fun definition() = ModuleDefinition {
    Name("PiTailnet")

    AsyncFunction("start") Coroutine { options: String, logLevel: String ->
      withContext(Dispatchers.IO) {
        Tailnet.setLogLevel(logLevel)
        Tailnet.setNetworks(phoneNetworksJson(context))
        Tailnet.start(stateFolder, options)
        watchNetworks()
      }
    }

    AsyncFunction("status") Coroutine { -> withContext(Dispatchers.IO) { Tailnet.status() } }

    AsyncFunction("request") Coroutine { options: String ->
      withContext(Dispatchers.IO) { Tailnet.request(options) }
    }

    AsyncFunction("forget") Coroutine { -> withContext(Dispatchers.IO) { Tailnet.forget(stateFolder) } }

    Function("hasFolder") { stateFolderPlace.exists() }

    Function("uptime") { SystemClock.elapsedRealtime().toDouble() }

    OnDestroy { stopWatchingNetworks() }
  }

  /** Tells Go whenever the phone moves between Wi-Fi and mobile data. */
  @Synchronized
  private fun watchNetworks() {
    if (networkWatcher != null) return
    val appContext = context.applicationContext
    val watcher = object : ConnectivityManager.NetworkCallback() {
      override fun onLinkPropertiesChanged(network: Network, properties: LinkProperties) = refresh()
      override fun onLost(network: Network) = refresh()
      private fun refresh() = Tailnet.setNetworks(phoneNetworksJson(appContext))
    }
    connectivity(appContext).registerDefaultNetworkCallback(watcher)
    networkWatcher = watcher
  }

  @Synchronized
  private fun stopWatchingNetworks() {
    val watcher = networkWatcher ?: return
    val context = appContext.reactContext ?: return
    connectivity(context).unregisterNetworkCallback(watcher)
    networkWatcher = null
  }

  private fun connectivity(context: Context) = context.getSystemService(ConnectivityManager::class.java)
}
