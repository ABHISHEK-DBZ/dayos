package com.dayos.app.ui.screens

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.SmartToy
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.CelestialOrbCanvas
import com.dayos.app.ui.components.SwipeToConfirmSlider

private data class SpecialistDaemon(
    val name: String,
    val subtitle: String,
    val prompt: String
)

@Composable
fun AIExecutiveScreen(
    vm: DayosViewModel,
    onBack: () -> Unit
) {
    val p = DayosThemeColors.palette
    val context = LocalContext.current
    val messages by vm.aiMessages.collectAsState()
    val pendingActions by vm.pendingAiActions.collectAsState()
    val isBusy by vm.isBusy.collectAsState()

    var inputText by remember { mutableStateOf("") }
    var isListening by remember { mutableStateOf(false) }
    var activeSubTab by remember { mutableStateOf("Daemons") }

    val daemons = remember {
        listOf(
            SpecialistDaemon("Attendance Guard", "Tracks attendance & alerts early", "Check my college attendance status"),
            SpecialistDaemon("Khata Nudger", "Manages shared expenses & settlements", "Summarize pending Khata balances"),
            SpecialistDaemon("Sprint Watcher", "Tracks tasks, deadlines & progress", "Review my high priority sprint tasks"),
            SpecialistDaemon("Focus Coach", "Deep work, study & time blocking", "Plan a 2-hour deep work block today")
        )
    }

    val startSpeech = remember(context) {
        {
            if (SpeechRecognizer.isRecognitionAvailable(context)) {
                val recognizer = SpeechRecognizer.createSpeechRecognizer(context)
                recognizer.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) { isListening = true }
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() { isListening = false }
                    override fun onError(error: Int) {
                        isListening = false
                        recognizer.destroy()
                    }
                    override fun onResults(results: Bundle?) {
                        isListening = false
                        val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                        if (!spoken.isNullOrBlank()) {
                            vm.sendAiMessage(spoken, voiceInput = true)
                        }
                        recognizer.destroy()
                    }
                    override fun onPartialResults(partialResults: Bundle?) {}
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                }
                recognizer.startListening(intent)
            }
        }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) startSpeech()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
    ) {
        // Header + Celestial Orb (matching AI Executive v2 in 21-screen sheet)
        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = p.textPrimary)
                }
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = buildAnnotatedString {
                        append("AI Executive ")
                        withStyle(SpanStyle(color = p.accentPrimary)) { append("v2") }
                    },
                    color = p.textPrimary,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold
                )
            }
            Text("Your personal AI, with specialist daemons", color = p.textSecondary, fontSize = 12.sp)

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(104.dp),
                contentAlignment = Alignment.Center
            ) {
                CelestialOrbCanvas(
                    accentColor = p.accentPrimary,
                    secondaryColor = p.accentSecondary,
                    modifier = Modifier.fillMaxSize()
                )
            }

            // Segmented Pills: Daemons | Workflows
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(p.card)
                    .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                    .padding(4.dp)
            ) {
                listOf("Daemons", "Workflows (${pendingActions.size})").forEachIndexed { idx, label ->
                    val key = if (idx == 0) "Daemons" else "Workflows"
                    val selected = activeSubTab == key
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(18.dp))
                            .background(if (selected) p.accentPrimary else Color.Transparent)
                            .clickable { activeSubTab = key }
                            .padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(label, color = if (selected) Color.White else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        AnimatedContent(
            targetState = activeSubTab,
            modifier = Modifier.weight(1f),
            label = "ai_subtab"
        ) { tab ->
            if (tab == "Workflows") {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    contentPadding = PaddingValues(bottom = 12.dp)
                ) {
                    if (pendingActions.isEmpty()) {
                        item {
                            Text("No pending actions awaiting approval.", color = p.textMuted, fontSize = 13.sp, modifier = Modifier.padding(top = 12.dp))
                        }
                    } else {
                        items(pendingActions, key = { it.id }) { act ->
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(p.card)
                                    .border(1.dp, p.accentPrimary.copy(alpha = 0.4f), RoundedCornerShape(16.dp))
                                    .padding(14.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(act.title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                        Text("${act.agentName} · ${act.riskLevel}", color = p.textMuted, fontSize = 11.sp)
                                    }
                                    IconButton(onClick = { vm.rejectAiAction(act.id) }, modifier = Modifier.size(28.dp)) {
                                        Icon(Icons.Default.Close, contentDescription = "Reject", tint = p.danger, modifier = Modifier.size(16.dp))
                                    }
                                }
                                Spacer(modifier = Modifier.height(10.dp))
                                SwipeToConfirmSlider(
                                    label = "Swipe right to approve",
                                    confirmedLabel = "Approved",
                                    onConfirmed = { vm.approveAiAction(act.id) }
                                )
                            }
                        }
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    contentPadding = PaddingValues(bottom = 12.dp)
                ) {
                    items(daemons, key = { it.name }) { d ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(p.card)
                                .border(1.dp, p.borderSubtle, RoundedCornerShape(14.dp))
                                .clickable { vm.sendAiMessage(d.prompt) }
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(p.accentPrimary.copy(alpha = 0.14f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.SmartToy, contentDescription = null, tint = p.accentPrimary, modifier = Modifier.size(18.dp))
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(d.name, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                Text(d.subtitle, color = p.textMuted, fontSize = 11.sp)
                            }
                            Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(p.success))
                        }
                    }

                    items(messages, key = { it.id }) { msg ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start
                        ) {
                            Column(
                                modifier = Modifier
                                    .widthIn(max = 300.dp)
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(if (msg.isUser) p.accentPrimary else p.card)
                                    .border(1.dp, if (msg.isUser) p.accentPrimary else p.borderSubtle, RoundedCornerShape(16.dp))
                                    .padding(14.dp)
                            ) {
                                Text(
                                    text = msg.text,
                                    color = if (msg.isUser) Color.White else p.textPrimary,
                                    fontSize = 13.sp,
                                    lineHeight = 19.sp
                                )
                                msg.proposedActions.forEach { act ->
                                    Spacer(modifier = Modifier.height(8.dp))
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(p.bg)
                                            .border(1.dp, p.borderSubtle, RoundedCornerShape(10.dp))
                                            .padding(8.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(act.title, color = p.textPrimary, fontSize = 11.sp, modifier = Modifier.weight(1f))
                                        TextButton(onClick = { vm.approveAiAction(act.id) }) {
                                            Text("Approve", color = p.success, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Bottom Input Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(p.surface)
                .border(1.dp, p.borderSubtle)
                .padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(
                onClick = {
                    val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
                    if (granted) startSpeech() else permissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                }
            ) {
                Icon(
                    imageVector = Icons.Default.Mic,
                    contentDescription = "Voice",
                    tint = if (isListening) p.danger else p.accentPrimary
                )
            }

            OutlinedTextField(
                value = inputText,
                onValueChange = { inputText = it },
                placeholder = { Text("Ask anything or assign a task...", color = p.textMuted, fontSize = 13.sp) },
                singleLine = true,
                modifier = Modifier.weight(1f),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = p.textPrimary,
                    unfocusedTextColor = p.textPrimary,
                    focusedBorderColor = p.accentPrimary,
                    unfocusedBorderColor = p.borderDefault
                )
            )

            Spacer(modifier = Modifier.width(8.dp))

            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(p.accentPrimary)
                    .clickable(enabled = !isBusy && inputText.isNotBlank()) {
                        val toSend = inputText
                        inputText = ""
                        vm.sendAiMessage(toSend)
                    },
                contentAlignment = Alignment.Center
            ) {
                if (isBusy) {
                    CircularProgressIndicator(color = Color.White, modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                } else {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send", tint = Color.White, modifier = Modifier.size(18.dp))
                }
            }
        }
    }
}
