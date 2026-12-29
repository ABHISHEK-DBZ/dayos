package com.dayos.app.data.remote

import com.google.gson.Gson
import com.google.gson.JsonObject
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import okhttp3.Request
import okhttp3.Response
import okhttp3.sse.EventSource
import okhttp3.sse.EventSourceListener
import okhttp3.sse.EventSources

enum class LiveState {
    CONNECTING,
    LIVE,
    OFFLINE
}

class RealtimeClient(
    private val apiClient: ApiClient,
    private val sessionManager: SessionManager
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val _liveState = MutableStateFlow(LiveState.OFFLINE)
    val liveState: StateFlow<LiveState> = _liveState.asStateFlow()

    private val _mutations = MutableSharedFlow<String>(extraBufferCapacity = 32)
    val mutations: SharedFlow<String> = _mutations.asSharedFlow()

    private var eventSource: EventSource? = null
    private var reconnectJob: Job? = null
    private var debounceJob: Job? = null
    private var started = false

    fun start() {
        if (started) return
        started = true
        connect()
    }

    fun stop() {
        started = false
        reconnectJob?.cancel()
        debounceJob?.cancel()
        eventSource?.cancel()
        eventSource = null
        _liveState.value = LiveState.OFFLINE
    }

    fun restart() {
        eventSource?.cancel()
        eventSource = null
        reconnectJob?.cancel()
        if (started) {
            connect()
        }
    }

    private fun connect() {
        val baseUrl = sessionManager.getBaseUrl()
        val streamUrl = "${baseUrl}api/v1/events/stream"
        _liveState.value = LiveState.CONNECTING

        val request = Request.Builder()
            .url(streamUrl)
            .header("Accept", "text/event-stream")
            .build()

        val factory = EventSources.createFactory(apiClient.sseOkHttpClient)
        eventSource = factory.newEventSource(request, object : EventSourceListener() {
            override fun onOpen(eventSource: EventSource, response: Response) {
                _liveState.value = LiveState.LIVE
            }

            override fun onEvent(
                eventSource: EventSource,
                id: String?,
                type: String?,
                data: String
            ) {
                when (type) {
                    "ready" -> _liveState.value = LiveState.LIVE
                    "mutation" -> {
                        _liveState.value = LiveState.LIVE
                        val path = extractPath(data) ?: return
                        debounceJob?.cancel()
                        debounceJob = scope.launch {
                            delay(180)
                            _mutations.tryEmit(path)
                        }
                    }
                }
            }

            override fun onClosed(eventSource: EventSource) {
                _liveState.value = LiveState.OFFLINE
                scheduleReconnect()
            }

            override fun onFailure(eventSource: EventSource, t: Throwable?, response: Response?) {
                _liveState.value = LiveState.OFFLINE
                scheduleReconnect()
            }
        })
    }

    private fun scheduleReconnect() {
        if (!started) return
        reconnectJob?.cancel()
        reconnectJob = scope.launch {
            delay(3000)
            if (started) {
                connect()
            }
        }
    }

    private val gson = Gson()

    private fun extractPath(jsonData: String): String? {
        return try {
            val obj = gson.fromJson(jsonData, JsonObject::class.java)
            obj?.get("path")?.asString
        } catch (_: Exception) {
            null
        }
    }
}
