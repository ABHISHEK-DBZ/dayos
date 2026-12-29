package com.dayos.app.data.remote

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.dayos.app.BuildConfig
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class AuthSession(
    val accessToken: String,
    val userId: String,
    val email: String,
    val fullName: String,
    val workspaceId: String?
)

class SessionManager(context: Context) {
    private val appContext = context.applicationContext

    private val prefs: SharedPreferences =
        appContext.getSharedPreferences("dayos_prefs", Context.MODE_PRIVATE)

    private val securePrefs: SharedPreferences = createSecurePrefs(appContext)

    private fun createSecurePrefs(ctx: Context): SharedPreferences {
        return try {
            val masterKey = MasterKey.Builder(ctx)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()
            EncryptedSharedPreferences.create(
                ctx,
                "dayos_secure_session",
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            )
        } catch (_: Exception) {
            ctx.getSharedPreferences("dayos_session_fallback", Context.MODE_PRIVATE)
        }
    }

    private val _session = MutableStateFlow(loadSession())
    val session: StateFlow<AuthSession?> = _session.asStateFlow()

    private val _baseUrl = MutableStateFlow(loadBaseUrl())
    val baseUrl: StateFlow<String> = _baseUrl.asStateFlow()

    private val _biometricEnabled = MutableStateFlow(prefs.getBoolean(KEY_BIOMETRIC, false))
    val biometricEnabled: StateFlow<Boolean> = _biometricEnabled.asStateFlow()

    private val _isDarkMode = MutableStateFlow(prefs.getBoolean(KEY_DARK_MODE, true))
    val isDarkMode: StateFlow<Boolean> = _isDarkMode.asStateFlow()

    fun setBiometricEnabled(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_BIOMETRIC, enabled).apply()
        _biometricEnabled.value = enabled
    }

    fun setDarkMode(dark: Boolean) {
        prefs.edit().putBoolean(KEY_DARK_MODE, dark).apply()
        _isDarkMode.value = dark
    }

    private fun loadSession(): AuthSession? {
        val token = securePrefs.getString(KEY_TOKEN, null) ?: return null
        val userId = securePrefs.getString(KEY_USER_ID, null) ?: return null
        val email = securePrefs.getString(KEY_EMAIL, null) ?: return null
        val fullName = securePrefs.getString(KEY_FULL_NAME, null) ?: "User"
        val workspaceId = securePrefs.getString(KEY_WORKSPACE_ID, null)
        return AuthSession(token, userId, email, fullName, workspaceId)
    }

    private fun loadBaseUrl(): String {
        val saved = prefs.getString(KEY_BASE_URL, null)
        if (saved.isNullOrBlank() || saved.contains("10.0.2.2")) {
            return BuildConfig.DEFAULT_API_BASE_URL
        }
        return normalizeBaseUrl(saved)
    }

    fun getAccessToken(): String? = _session.value?.accessToken

    fun getBaseUrl(): String = _baseUrl.value

    fun setBaseUrl(rawUrl: String) {
        val normalized = normalizeBaseUrl(rawUrl)
        prefs.edit().putString(KEY_BASE_URL, normalized).apply()
        _baseUrl.value = normalized
    }

    fun saveSession(token: String, user: UserDto) {
        securePrefs.edit()
            .putString(KEY_TOKEN, token)
            .putString(KEY_USER_ID, user.id)
            .putString(KEY_EMAIL, user.email)
            .putString(KEY_FULL_NAME, user.fullName)
            .putString(KEY_WORKSPACE_ID, user.activeWorkspaceId)
            .apply()
        _session.value = AuthSession(
            accessToken = token,
            userId = user.id,
            email = user.email,
            fullName = user.fullName,
            workspaceId = user.activeWorkspaceId
        )
    }

    fun clearSession() {
        securePrefs.edit()
            .remove(KEY_TOKEN)
            .remove(KEY_USER_ID)
            .remove(KEY_EMAIL)
            .remove(KEY_FULL_NAME)
            .remove(KEY_WORKSPACE_ID)
            .apply()
        _session.value = null
    }

    companion object {
        private const val KEY_TOKEN = "access_token"
        private const val KEY_USER_ID = "user_id"
        private const val KEY_EMAIL = "user_email"
        private const val KEY_FULL_NAME = "user_full_name"
        private const val KEY_WORKSPACE_ID = "workspace_id"
        private const val KEY_BASE_URL = "api_base_url"
        private const val KEY_BIOMETRIC = "biometric_lock"
        private const val KEY_DARK_MODE = "dark_mode"

        fun normalizeBaseUrl(raw: String): String {
            val trimmed = raw.trim()
            if (trimmed.isEmpty()) return BuildConfig.DEFAULT_API_BASE_URL
            val withScheme = if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
                trimmed
            } else {
                "http://$trimmed"
            }
            return if (withScheme.endsWith("/")) withScheme else "$withScheme/"
        }
    }
}
