package com.dayos.app.ui

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.viewmodel.compose.viewModel
import com.dayos.app.theme.DAYOSTheme
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.components.DayosLogo
import com.dayos.app.ui.components.QuickCaptureBottomSheet
import com.dayos.app.ui.screens.*
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter

class MainActivity : FragmentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val vm: DayosViewModel = viewModel()
            val isDarkMode by vm.isDarkMode.collectAsState()
            DAYOSTheme(darkTheme = isDarkMode) {
                val session by vm.session.collectAsState()
                val biometricEnabled by vm.biometricEnabled.collectAsState()
                val isBusy by vm.isBusy.collectAsState()
                val statusMessage by vm.statusMessage.collectAsState()
                var showAuthScreen by remember { mutableStateOf(false) }
                var authRegisterMode by remember { mutableStateOf(false) }
                var isUnlocked by remember(session?.userId) { mutableStateOf(!biometricEnabled) }

                LaunchedEffect(session, biometricEnabled) {
                    if (session == null || !biometricEnabled) {
                        isUnlocked = true
                    }
                }

                if (session == null) {
                    if (!showAuthScreen) {
                        IntroScreen(
                            isDarkMode = isDarkMode,
                            onToggleTheme = vm::toggleDarkMode,
                            onGetStarted = {
                                authRegisterMode = true
                                showAuthScreen = true
                            },
                            onSignIn = {
                                authRegisterMode = false
                                showAuthScreen = true
                            }
                        )
                    } else {
                        AuthScreen(
                            initialRegisterMode = authRegisterMode,
                            isDarkMode = isDarkMode,
                            isBusy = isBusy,
                            errorMessage = statusMessage,
                            onToggleTheme = vm::toggleDarkMode,
                            onBackToIntro = { showAuthScreen = false },
                            onLogin = vm::login,
                            onRegister = vm::register
                        )
                    }
                } else if (biometricEnabled && !isUnlocked) {
                    BiometricLockGate(
                        activity = this@MainActivity,
                        onUnlocked = { isUnlocked = true },
                        onSignOut = { vm.logout() }
                    )
                } else {
                    MainAppScaffold(vm)
                }
            }
        }
    }
}

@Composable
private fun BiometricLockGate(
    activity: FragmentActivity,
    onUnlocked: () -> Unit,
    onSignOut: () -> Unit
) {
    val p = DayosThemeColors.palette
    val context = LocalContext.current
    var authError by remember { mutableStateOf<String?>(null) }

    val triggerPrompt = remember(activity) {
        {
            val manager = BiometricManager.from(context)
            val authenticators = BiometricManager.Authenticators.BIOMETRIC_STRONG or
                BiometricManager.Authenticators.DEVICE_CREDENTIAL
            if (manager.canAuthenticate(authenticators) == BiometricManager.BIOMETRIC_SUCCESS) {
                val executor = ContextCompat.getMainExecutor(context)
                val prompt = BiometricPrompt(
                    activity,
                    executor,
                    object : BiometricPrompt.AuthenticationCallback() {
                        override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                            onUnlocked()
                        }

                        override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                            authError = errString.toString()
                        }
                    }
                )
                val info = BiometricPrompt.PromptInfo.Builder()
                    .setTitle("Unlock DAYOS")
                    .setSubtitle("Verify your identity to access your workspace")
                    .setAllowedAuthenticators(authenticators)
                    .build()
                prompt.authenticate(info)
            } else {
                onUnlocked()
            }
        }
    }

    LaunchedEffect(Unit) {
        triggerPrompt()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        DayosLogo(size = 76.dp)
        Spacer(modifier = Modifier.height(20.dp))
        Text("DAYOS Locked", color = p.textPrimary, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = authError ?: "Authenticate with biometrics or device PIN to continue.",
            color = if (authError != null) p.danger else p.textSecondary,
            fontSize = 13.sp
        )
        Spacer(modifier = Modifier.height(24.dp))
        Button(
            onClick = { triggerPrompt() },
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White),
            modifier = Modifier.fillMaxWidth().height(50.dp)
        ) {
            Icon(Icons.Default.Fingerprint, contentDescription = null, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text("Unlock DAYOS", fontWeight = FontWeight.SemiBold)
        }
        Spacer(modifier = Modifier.height(10.dp))
        TextButton(onClick = onSignOut) {
            Text("Sign out", color = p.textMuted)
        }
    }
}

private data class NavTabItem(
    val route: String,
    val label: String,
    val icon: ImageVector
)

@Composable
fun MainAppScaffold(vm: DayosViewModel) {
    var currentScreen by remember { mutableStateOf("Home") }
    var modulesInitialTab by remember { mutableStateOf("College") }
    var showQuickCapture by remember { mutableStateOf(false) }
    var showQuickTaskDialog by remember { mutableStateOf(false) }
    var showQuickTransactionDialog by remember { mutableStateOf(false) }
    var showQuickEventDialog by remember { mutableStateOf(false) }

    val accounts by vm.accounts.collectAsState()
    val statusMessage by vm.statusMessage.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val p = DayosThemeColors.palette

    LaunchedEffect(statusMessage) {
        statusMessage?.let {
            snackbarHostState.showSnackbar(it)
            vm.clearStatusMessage()
        }
    }

    val navTabs = remember {
        listOf(
            NavTabItem("Home", "Home", Icons.Default.Home),
            NavTabItem("Calendar", "Calendar", Icons.Default.CalendarMonth),
            NavTabItem("AI", "AI", Icons.Default.AutoAwesome),
            NavTabItem("Projects", "Projects", Icons.Default.Layers),
            NavTabItem("Profile", "Profile", Icons.Default.Person)
        )
    }

    val showBottomBar = currentScreen in listOf("Home", "Calendar", "AI", "Projects", "Profile")

    Scaffold(
        containerColor = p.bg,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            if (showBottomBar) {
                val activeIndex = navTabs.indexOfFirst { it.route == currentScreen }.coerceAtLeast(0)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(p.surface)
                        .border(1.dp, p.borderSubtle)
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                ) {
                    BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                        val slotWidth = maxWidth / navTabs.size
                        val pillWidth = (slotWidth - 10.dp).coerceAtLeast(48.dp)
                        val indicatorX by animateDpAsState(
                            targetValue = slotWidth * activeIndex + (slotWidth - pillWidth) / 2,
                            animationSpec = tween(250, easing = FastOutSlowInEasing),
                            label = "nav_slide_pill"
                        )

                        Box(
                            modifier = Modifier
                                .offset(x = indicatorX)
                                .size(width = pillWidth, height = 52.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(p.accentPrimary.copy(alpha = 0.14f))
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            navTabs.forEach { tab ->
                                val selected = currentScreen == tab.route
                                Column(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(52.dp)
                                        .clip(RoundedCornerShape(14.dp))
                                        .clickable { currentScreen = tab.route },
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center
                                ) {
                                    Icon(
                                        imageVector = tab.icon,
                                        contentDescription = tab.label,
                                        tint = if (selected) p.accentPrimary else p.textMuted,
                                        modifier = Modifier.size(20.dp)
                                    )
                                    Spacer(modifier = Modifier.height(2.dp))
                                    Text(
                                        text = tab.label,
                                        color = if (selected) p.accentPrimary else p.textMuted,
                                        fontSize = 10.sp,
                                        fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            AnimatedContent(
                targetState = currentScreen,
                transitionSpec = {
                    (fadeIn(tween(190, easing = FastOutSlowInEasing)) +
                        slideInVertically(tween(190, easing = FastOutSlowInEasing)) { it / 28 })
                        .togetherWith(fadeOut(tween(130)))
                },
                label = "screen_transition"
            ) { screen ->
                when (screen) {
                    "Home" -> HomeScreen(
                        vm = vm,
                        onOpenAI = { currentScreen = "AI" },
                        onOpenPlanner = { currentScreen = "Calendar" },
                        onOpenFinance = { currentScreen = "Finance" },
                        onOpenKhata = { currentScreen = "Khata" },
                        onOpenSprints = { currentScreen = "Projects" },
                        onOpenTasks = { currentScreen = "Tasks" },
                        onOpenModules = { tab ->
                            modulesInitialTab = tab
                            currentScreen = "Modules"
                        },
                        onOpenQuickCapture = { showQuickCapture = true },
                        onOpenProfile = { currentScreen = "Profile" }
                    )
                    "Calendar" -> CalendarScreen(
                        vm = vm,
                        onAddEvent = { showQuickEventDialog = true },
                        onAddTask = { showQuickTaskDialog = true }
                    )
                    "AI" -> AIExecutiveScreen(
                        vm = vm,
                        onBack = { currentScreen = "Home" }
                    )
                    "Projects" -> ProjectsScreen(
                        vm = vm,
                        onOpenFinance = { currentScreen = "Finance" },
                        onOpenKhata = { currentScreen = "Khata" }
                    )
                    "Profile" -> SettingsScreen(
                        vm = vm,
                        onBack = { currentScreen = "Home" },
                        onOpenModules = { tab ->
                            modulesInitialTab = tab
                            currentScreen = "Modules"
                        }
                    )
                    "Modules" -> WorkspaceModulesScreen(
                        vm = vm,
                        initialTab = modulesInitialTab,
                        onBack = { currentScreen = "Home" }
                    )
                    "Finance" -> FinanceScreen(
                        vm = vm,
                        onBack = { currentScreen = "Home" },
                        onAddExpense = { showQuickTransactionDialog = true },
                        onOpenKhata = { currentScreen = "Khata" }
                    )
                    "Tasks" -> TasksScreen(
                        vm = vm,
                        onBack = { currentScreen = "Home" },
                        onAddTask = { showQuickTaskDialog = true }
                    )
                    "Khata" -> KhataBookScreen(
                        vm = vm,
                        onBack = { currentScreen = "Finance" }
                    )
                }
            }
        }
    }

    if (showQuickCapture) {
        QuickCaptureBottomSheet(
            onDismiss = { showQuickCapture = false },
            onSelectAction = { action ->
                when (action) {
                    "Voice Command", "Create Note" -> currentScreen = "AI"
                    "Add Task" -> showQuickTaskDialog = true
                    "Record Expense", "Scan Receipt" -> showQuickTransactionDialog = true
                    "Schedule Event" -> showQuickEventDialog = true
                }
            }
        )
    }

    if (showQuickTaskDialog) {
        QuickTaskDialog(
            onDismiss = { showQuickTaskDialog = false },
            onConfirm = { title, priority ->
                vm.createTask(title, priority)
                showQuickTaskDialog = false
            }
        )
    }

    if (showQuickTransactionDialog) {
        QuickTransactionDialog(
            accounts = accounts.map { it.id to it.name },
            onDismiss = { showQuickTransactionDialog = false },
            onConfirm = { desc, category, amount, txType, accountId ->
                vm.createTransaction(desc, category, amount, txType, accountId)
                showQuickTransactionDialog = false
            }
        )
    }

    if (showQuickEventDialog) {
        QuickEventDialog(
            onDismiss = { showQuickEventDialog = false },
            onConfirm = { title, type, location, startIso, endIso ->
                vm.createCalendarEvent(title, type, startIso, endIso, location)
                showQuickEventDialog = false
            }
        )
    }
}

@Composable
fun QuickTaskDialog(
    onDismiss: () -> Unit,
    onConfirm: (String, String) -> Unit
) {
    val p = DayosThemeColors.palette
    var title by remember { mutableStateOf("") }
    var priority by remember { mutableStateOf("HIGH") }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = p.surface,
        title = { Text("New Task", color = p.textPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Task title") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = p.textPrimary,
                        unfocusedTextColor = p.textPrimary,
                        focusedBorderColor = p.accentPrimary,
                        unfocusedBorderColor = p.borderDefault,
                        focusedLabelColor = p.accentPrimary,
                        unfocusedLabelColor = p.textMuted
                    )
                )
                Spacer(modifier = Modifier.height(12.dp))
                Text("Priority", color = p.textSecondary, fontSize = 12.sp)
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("LOW", "MEDIUM", "HIGH").forEach { item ->
                        FilterChip(
                            selected = priority == item,
                            onClick = { priority = item },
                            label = { Text(item, fontSize = 11.sp, maxLines = 1) }
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onConfirm(title, priority) },
                enabled = title.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
            ) {
                Text("Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel", color = p.textMuted) }
        }
    )
}

@Composable
fun QuickTransactionDialog(
    accounts: List<Pair<String, String>>,
    onDismiss: () -> Unit,
    onConfirm: (String, String, Double, String, String?) -> Unit
) {
    val p = DayosThemeColors.palette
    var desc by remember { mutableStateOf("") }
    var amountText by remember { mutableStateOf("") }
    var txType by remember { mutableStateOf("EXPENSE") }
    var category by remember { mutableStateOf("Food") }
    var selectedAccountId by remember(accounts) { mutableStateOf(accounts.firstOrNull()?.first) }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = p.textPrimary,
        unfocusedTextColor = p.textPrimary,
        focusedBorderColor = p.accentPrimary,
        unfocusedBorderColor = p.borderDefault,
        focusedLabelColor = p.accentPrimary,
        unfocusedLabelColor = p.textMuted
    )

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = p.surface,
        title = { Text("Record Transaction", color = p.textPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(p.bg)
                        .padding(4.dp)
                ) {
                    listOf("EXPENSE" to "Expense", "INCOME" to "Income").forEach { (typeKey, label) ->
                        val selected = txType == typeKey
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (selected) (if (typeKey == "INCOME") p.success else p.accentPrimary) else Color.Transparent)
                                .clickable {
                                    txType = typeKey
                                    category = if (typeKey == "INCOME") "Freelance" else "Food"
                                }
                                .padding(vertical = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(label, color = if (selected) Color.White else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
                OutlinedTextField(
                    value = desc,
                    onValueChange = { desc = it },
                    label = { Text("Description") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = fieldColors
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it },
                    label = { Text("Amount (₹)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = fieldColors
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text("Category", color = p.textSecondary, fontSize = 12.sp)
                Spacer(modifier = Modifier.height(6.dp))
                val cats = if (txType == "INCOME") listOf("Freelance", "Salary", "Stipend", "Gift") else listOf("Food", "Transport", "Cloud", "College")
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    cats.forEach { cat ->
                        FilterChip(
                            selected = category == cat,
                            onClick = { category = cat },
                            label = { Text(cat, fontSize = 11.sp, maxLines = 1) }
                        )
                    }
                }
                if (accounts.isNotEmpty()) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text("Account", color = p.textSecondary, fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        accounts.forEach { (id, name) ->
                            FilterChip(
                                selected = selectedAccountId == id,
                                onClick = { selectedAccountId = id },
                                label = { Text(name, fontSize = 11.sp, maxLines = 1) }
                            )
                        }
                    }
                }
            }
        },
        confirmButton = {
            val amount = amountText.toDoubleOrNull() ?: 0.0
            Button(
                onClick = { onConfirm(desc, category, amount, txType, selectedAccountId) },
                enabled = desc.isNotBlank() && amount > 0.0,
                colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
            ) {
                Text("Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel", color = p.textMuted) }
        }
    )
}

@Composable
fun QuickEventDialog(
    onDismiss: () -> Unit,
    onConfirm: (String, String, String?, String, String) -> Unit
) {
    val p = DayosThemeColors.palette
    var title by remember { mutableStateOf("") }
    var location by remember { mutableStateOf("") }
    var eventType by remember { mutableStateOf("MEETING") }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = p.textPrimary,
        unfocusedTextColor = p.textPrimary,
        focusedBorderColor = p.accentPrimary,
        unfocusedBorderColor = p.borderDefault,
        focusedLabelColor = p.accentPrimary,
        unfocusedLabelColor = p.textMuted
    )

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = p.surface,
        title = { Text("Schedule Event", color = p.textPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Event title") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = fieldColors
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = location,
                    onValueChange = { location = it },
                    label = { Text("Location / Link (optional)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    colors = fieldColors
                )
                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("MEETING", "CLASS", "FOCUS").forEach { t ->
                        FilterChip(
                            selected = eventType == t,
                            onClick = { eventType = t },
                            label = { Text(t, fontSize = 11.sp, maxLines = 1) }
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val today = LocalDate.now()
                    val start = LocalTime.now().plusHours(1).withMinute(0).withSecond(0)
                    val end = start.plusHours(1)
                    val fmt = DateTimeFormatter.ISO_LOCAL_DATE_TIME
                    onConfirm(
                        title,
                        eventType,
                        location.ifBlank { null },
                        "${today.atTime(start).format(fmt)}Z",
                        "${today.atTime(end).format(fmt)}Z"
                    )
                },
                enabled = title.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
            ) {
                Text("Schedule")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel", color = p.textMuted) }
        }
    )
}
