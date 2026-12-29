package com.dayos.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.data.remote.LiveState
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.AnimatedThemeSwitch

@Composable
fun SettingsScreen(
    vm: DayosViewModel,
    onBack: () -> Unit,
    onOpenModules: (String) -> Unit
) {
    val p = DayosThemeColors.palette
    val session by vm.session.collectAsState()
    val biometricEnabled by vm.biometricEnabled.collectAsState()
    val isDarkMode by vm.isDarkMode.collectAsState()
    val liveState by vm.liveState.collectAsState()
    val isBusy by vm.isBusy.collectAsState()

    var fullName by remember(session?.fullName) { mutableStateOf(session?.fullName ?: "") }
    var workspaceName by remember { mutableStateOf("") }
    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = p.textPrimary,
        unfocusedTextColor = p.textPrimary,
        focusedBorderColor = p.accentPrimary,
        unfocusedBorderColor = p.borderDefault,
        focusedLabelColor = p.accentPrimary,
        unfocusedLabelColor = p.textMuted
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        Spacer(modifier = Modifier.height(14.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = p.textPrimary)
                }
                Text("Settings & Profile", color = p.textPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
            AnimatedThemeSwitch(isDark = isDarkMode, onToggle = vm::toggleDarkMode)
        }

        Spacer(modifier = Modifier.height(14.dp))

        Text("All Workspace Modules", color = p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            listOf(
                "College", "Inbox", "Meetings", "Contacts", "Documents",
                "Hackathons", "Automations", "Integrations", "Explore", "Music", "Customization"
            ).forEach { mod ->
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(p.card)
                        .border(1.dp, p.borderSubtle, RoundedCornerShape(12.dp))
                        .clickable { onOpenModules(mod) }
                        .padding(horizontal = 14.dp, vertical = 8.dp)
                ) {
                    Text(mod, color = p.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        SettingsCard(title = "Account & Profile", icon = Icons.Default.Person) {
            Text(session?.email ?: "", color = p.textSecondary, fontSize = 12.sp)
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedTextField(
                value = fullName,
                onValueChange = { fullName = it },
                label = { Text("Full name") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors
            )
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(
                value = workspaceName,
                onValueChange = { workspaceName = it },
                label = { Text("Workspace name (optional)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors
            )
            Spacer(modifier = Modifier.height(12.dp))
            Button(
                onClick = { vm.updateProfile(fullName, workspaceName) },
                enabled = !isBusy && fullName.isNotBlank(),
                shape = RoundedCornerShape(10.dp),
                colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
            ) {
                Text("Save profile", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        SettingsCard(title = "Security & Biometrics", icon = Icons.Default.Security) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Biometric app lock", color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                    Text("Require fingerprint or PIN on launch", color = p.textMuted, fontSize = 11.sp)
                }
                Switch(
                    checked = biometricEnabled,
                    onCheckedChange = { vm.setBiometricEnabled(it) }
                )
            }

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = p.borderSubtle)
            Spacer(modifier = Modifier.height(12.dp))

            OutlinedTextField(
                value = currentPassword,
                onValueChange = { currentPassword = it },
                label = { Text("Current password") },
                visualTransformation = PasswordVisualTransformation(),
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors
            )
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(
                value = newPassword,
                onValueChange = { newPassword = it },
                label = { Text("New password (8+ chars, letter & number)") },
                visualTransformation = PasswordVisualTransformation(),
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors
            )
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedButton(
                onClick = {
                    vm.changePassword(currentPassword, newPassword)
                    currentPassword = ""
                    newPassword = ""
                },
                enabled = !isBusy && currentPassword.isNotBlank() && newPassword.length >= 8,
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Update password", color = p.textPrimary, fontSize = 13.sp)
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        SettingsCard(title = "Sync & Devices", icon = Icons.Default.CloudDone) {
            val streamText = when (liveState) {
                LiveState.LIVE -> "Connected (AWS SSE live)"
                LiveState.CONNECTING -> "Connecting..."
                LiveState.OFFLINE -> "Disconnected"
            }
            Text(streamText, color = if (liveState == LiveState.LIVE) p.success else p.warning, fontSize = 13.sp, fontWeight = FontWeight.Medium)
            Spacer(modifier = Modifier.height(4.dp))
            Text("JWT stored in EncryptedSharedPreferences (AES-256 GCM)", color = p.textMuted, fontSize = 11.sp)
        }

        Spacer(modifier = Modifier.height(16.dp))

        OutlinedButton(
            onClick = { vm.logout() },
            modifier = Modifier.fillMaxWidth().height(48.dp),
            shape = RoundedCornerShape(12.dp)
        ) {
            Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, tint = p.danger, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text("Sign out", color = p.danger, fontWeight = FontWeight.SemiBold)
        }

        Spacer(modifier = Modifier.height(28.dp))
    }
}

@Composable
private fun SettingsCard(
    title: String,
    icon: ImageVector,
    content: @Composable ColumnScope.() -> Unit
) {
    val p = DayosThemeColors.palette
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(p.card)
            .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, contentDescription = null, tint = p.accentPrimary, modifier = Modifier.size(17.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text(title, color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
        }
        Spacer(modifier = Modifier.height(12.dp))
        content()
    }
}
