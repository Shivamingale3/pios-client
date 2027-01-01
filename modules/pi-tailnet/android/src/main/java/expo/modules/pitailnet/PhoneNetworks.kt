package expo.modules.pitailnet

import android.content.Context
import android.net.ConnectivityManager
import org.json.JSONArray
import org.json.JSONObject
import java.net.NetworkInterface

/** Lists the phone's networks as JSON, because Android doesn't let Go read them. */
internal fun phoneNetworksJson(context: Context): String {
  val connectivity = context.getSystemService(ConnectivityManager::class.java)
  val defaultInterface = connectivity.getLinkProperties(connectivity.activeNetwork)?.interfaceName
  val interfaces = JSONArray()
  for (network in NetworkInterface.getNetworkInterfaces()?.toList().orEmpty()) {
    if (!network.isUp) continue
    interfaces.put(
      JSONObject()
        .put("name", network.name)
        .put("index", network.index)
        .put("mtu", network.mtu)
        .put("loopback", network.isLoopback)
        .put("addresses", JSONArray(network.inetAddresses.toList().mapNotNull { it.hostAddress }))
    )
  }
  return JSONObject()
    .put("defaultInterface", defaultInterface.orEmpty())
    .put("interfaces", interfaces)
    .toString()
}
