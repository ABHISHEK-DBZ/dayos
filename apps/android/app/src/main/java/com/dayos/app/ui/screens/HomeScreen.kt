package com.dayos.app.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.data.remote.LiveState
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.*

@Composable
fun HomeScreen(
    vm: DayosViewModel,
    onOpenAI: () -> Unit,
    onOpenPlanner: () -> Unit,
    onOpenFinance: () -> Unit,
    onOpenKhata: () -> Unit,
    onOpenSprints: () -> Unit,
    onOpenTasks: () -> Unit,
    onOpenModules: (String) -> Unit,
    onOpenQuickCapture: () -> Unit,
    onOpenProfile: () -> Unit
) {
    val p = DayosThemeColors.palette
    val overview by vm.dashboardOverview.collectAsState()
    val tasks by vm.tasks.collectAsState()
    val projects by vm.projects.collectAsState()
    val events by vm.calendarEvents.collectAsState()
    val khataLoans by vm.khataLoans.collectAsState()
    val courses by vm.courses.collectAsState()
    val contacts by vm.contacts.collectAsState()
    val pendingActions by vm.pendingAiActions.collectAsState()
    val session by vm.session.collectAsState()
    val isDarkMode by vm.isDarkMode.collectAsState()
    val liveState by vm.liveState.collectAsState()

    var showSearchDialog by remember { mutableStateOf(false) }
    var showNotificationsDialog by remember { mutableStateOf(false) }
    var pullDownPx by remember { mutableStateOf(0f) }

    val initials = remember(session?.fullName) {
        (session?.fullName ?: "DY")
            .split(" ")
            .filter { it.isNotBlank() }
            .take(2)
            .joinToString("") { it.first().uppercaseChar().toString() }
            .ifBlank { "DY" }
    }

    val liveColor = when (liveState) {
        LiveState.LIVE -> p.success
        LiveState.CONNECTING -> p.warning
        LiveState.OFFLINE -> p.danger
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
    ) {
        // Pull-down Quick Capture Pill (domussab video gesture)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .pointerInput(Unit) {
                    detectVerticalDragGestures(
                        onDragEnd = {
                            if (pullDownPx > 55f) onOpenQuickCapture()
                            pullDownPx = 0f
                        },
                        onDragCancel = { pullDownPx = 0f },
                        onVerticalDrag = { _, dragAmount ->
                            pullDownPx = (pullDownPx + dragAmount).coerceIn(0f, 120f)
                        }
                    )
                }
                .padding(top = 8.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .width(42.dp)
                    .height(4.dp)
                    .clip(CircleShape)
                    .background(p.borderDefault)
                    .clickable { onOpenQuickCapture() }
            )
        }

        // Top Bar matching Overview (Home) in 21-screen sheet
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                DayosLogo(size = 34.dp)
                Spacer(modifier = Modifier.width(8.dp))
                Text("DAYOS", color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.width(6.dp))
                Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(liveColor))
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                AnimatedThemeSwitch(isDark = isDarkMode, onToggle = vm::toggleDarkMode)
                Spacer(modifier = Modifier.width(4.dp))
                IconButton(onClick = { showSearchDialog = true }, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Default.Search, contentDescription = "Search", tint = p.textSecondary, modifier = Modifier.size(20.dp))
                }
                IconButton(onClick = { showNotificationsDialog = true }, modifier = Modifier.size(34.dp)) {
                    Icon(Icons.Default.NotificationsNone, contentDescription = "Alerts", tint = p.textSecondary, modifier = Modifier.size(20.dp))
                }
                Spacer(modifier = Modifier.width(4.dp))
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(p.accentPrimary, p.accentSecondary)))
                        .clickable { onOpenProfile() },
                    contentAlignment = Alignment.Center
                ) {
                    Text(initials, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
            }
        }

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
            contentPadding = PaddingValues(top = 4.dp, bottom = 24.dp)
        ) {
            // Greeting + Date Pill
            item {
                StaggeredEntrance(0) {
                    val firstName = session?.fullName?.trim()?.split(" ")?.firstOrNull().orEmpty().ifBlank { "Executive" }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Top
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Good day,", color = p.textSecondary, fontSize = 15.sp, fontWeight = FontWeight.Medium)
                            Text(firstName, color = p.textPrimary, fontSize = 26.sp, fontWeight = FontWeight.Bold)
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(p.card)
                                .border(1.dp, p.borderSubtle, RoundedCornerShape(10.dp))
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = overview?.user?.dateFormatted ?: "Today",
                                color = p.textSecondary,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                }
            }

            // Glowing AI Executive Card (matching design sheet Overview)
            item {
                StaggeredEntrance(1) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .background(
                                Brush.linearGradient(
                                    listOf(p.card, p.accentPrimary.copy(alpha = if (p.isDark) 0.16f else 0.10f))
                                )
                            )
                            .border(1.dp, p.accentPrimary.copy(alpha = 0.35f), RoundedCornerShape(18.dp))
                            .clickable { onOpenAI() }
                            .padding(16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(CircleShape)
                                        .background(p.accentPrimary.copy(alpha = 0.18f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = p.accentPrimary, modifier = Modifier.size(19.dp))
                                }
                                Spacer(modifier = Modifier.width(12.dp))
                                Column {
                                    Text("AI Executive", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                                    Text("10 Daemons · Active", color = p.success, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                                }
                            }
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, tint = p.textSecondary)
                        }
                    }
                }
            }

            // 4-Column Quick Grid: College | Khata | Projects | Finance
            item {
                StaggeredEntrance(2) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        QuickModuleTile("College", Icons.Default.School, p.info, Modifier.weight(1f)) { onOpenModules("College") }
                        QuickModuleTile("Khata", Icons.Default.Receipt, p.success, Modifier.weight(1f), onOpenKhata)
                        QuickModuleTile("Projects", Icons.Default.Folder, p.accentPrimary, Modifier.weight(1f), onOpenSprints)
                        QuickModuleTile("Finance", Icons.Default.AccountBalanceWallet, p.accentSecondary, Modifier.weight(1f), onOpenFinance)
                    }
                }
            }

            // All Modules Horizontal Ribbon (Tasks, Inbox, Meetings, Contacts, Documents, Hackathons, Automations, Integrations, Explore, Music, Customization)
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(10.dp))
                            .clickable { onOpenTasks() }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text("Tasks (${tasks.count { !it.isCompleted }})", color = p.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                    listOf("Inbox", "Meetings", "Contacts", "Documents", "Hackathons", "Automations", "Integrations", "Explore", "Music", "Customization").forEach { mod ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(p.card)
                                .border(1.dp, p.borderSubtle, RoundedCornerShape(10.dp))
                                .clickable { onOpenModules(mod) }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) {
                            Text(mod, color = p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                        }
                    }
                }
            }

            // Today Timeline
            item {
                StaggeredEntrance(3) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(18.dp))
                            .padding(16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Today", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            Text(
                                text = "View All",
                                color = p.accentPrimary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.clickable { onOpenPlanner() }
                            )
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        val upcoming = (overview?.schedule ?: emptyList()).take(3)
                        if (upcoming.isEmpty() && events.isEmpty()) {
                            Text("No blocks scheduled. Tap View All to add.", color = p.textMuted, fontSize = 12.sp)
                        } else {
                            val listToShow = if (upcoming.isNotEmpty()) {
                                upcoming.map { Triple(it.startTime.substringAfter("T").take(5), it.title, it.location ?: it.eventType) }
                            } else {
                                events.take(3).map { Triple(it.startTime.substringAfter("T").take(5), it.title, it.location ?: it.eventType) }
                            }
                            listToShow.forEach { (time, title, sub) ->
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .width(3.dp)
                                            .height(30.dp)
                                            .clip(RoundedCornerShape(3.dp))
                                            .background(p.accentPrimary)
                                    )
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(title, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                        Text("${time.ifBlank { "Today" }} · $sub", color = p.textSecondary, fontSize = 11.sp)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Priority Tasks directly on Home
            item {
                StaggeredEntrance(4) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(18.dp))
                            .padding(16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Priority Tasks", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            Text(
                                text = "View All",
                                color = p.accentPrimary,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.clickable { onOpenTasks() }
                            )
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        val openTasks = tasks.take(3)
                        if (openTasks.isEmpty()) {
                            Text("No tasks yet. Tap + below to add one.", color = p.textMuted, fontSize = 12.sp)
                        } else {
                            openTasks.forEach { task ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable { vm.toggleTask(task) }
                                        .padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = if (task.isCompleted) Icons.Default.CheckBox else Icons.Default.CheckBoxOutlineBlank,
                                        contentDescription = null,
                                        tint = if (task.isCompleted) p.success else p.textMuted,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Text(
                                        text = task.title,
                                        color = if (task.isCompleted) p.textMuted else p.textPrimary,
                                        fontSize = 13.sp,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Text(
                                        text = task.priority,
                                        color = if (task.priority == "HIGH" || task.priority == "URGENT") p.accentPrimary else p.textMuted,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Bottom Bento: Attendance + Khata
            item {
                val avgAttendance = if (courses.isNotEmpty()) courses.map { it.attendancePercent }.average().toInt() else 86
                val netKhata = khataLoans.sumOf { if (it.direction == "LENT") it.remainingMinor else -it.remainingMinor } / 100

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
                            .clickable { onOpenModules("College") }
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(modifier = Modifier.size(38.dp), contentAlignment = Alignment.Center) {
                            Canvas(modifier = Modifier.fillMaxSize()) {
                                drawArc(p.borderDefault, 0f, 360f, false, style = Stroke(4.dp.toPx(), cap = StrokeCap.Round))
                                drawArc(p.success, -90f, 360f * (avgAttendance.coerceIn(0, 100) / 100f), false, style = Stroke(4.dp.toPx(), cap = StrokeCap.Round))
                            }
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text("$avgAttendance%", color = p.textPrimary, fontSize = 17.sp, fontWeight = FontWeight.Bold)
                            Text("Attendance", color = p.textMuted, fontSize = 11.sp)
                        }
                    }

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
                            .clickable { onOpenKhata() }
                            .padding(14.dp)
                    ) {
                        Text("Khata Balance", color = p.textMuted, fontSize = 11.sp)
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = "${if (netKhata >= 0) "+" else "-"}₹${kotlin.math.abs(netKhata)}",
                            color = if (netKhata >= 0) p.success else p.danger,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }

    if (showSearchDialog) {
        var query by remember { mutableStateOf("") }
        val matchedTasks = tasks.filter { it.title.contains(query, ignoreCase = true) }.take(3)
        val matchedProjects = projects.filter { it.title.contains(query, ignoreCase = true) }.take(2)
        val matchedContacts = contacts.filter { it.name.contains(query, ignoreCase = true) }.take(2)

        AlertDialog(
            onDismissRequest = { showSearchDialog = false },
            containerColor = p.surface,
            title = { Text("Search workspace", color = p.textPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column {
                    OutlinedTextField(
                        value = query,
                        onValueChange = { query = it },
                        placeholder = { Text("Tasks, projects, contacts...") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = p.textPrimary,
                            unfocusedTextColor = p.textPrimary,
                            focusedBorderColor = p.accentPrimary,
                            unfocusedBorderColor = p.borderDefault
                        )
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    matchedTasks.forEach {
                        Text(
                            text = "Task: ${it.title}",
                            color = p.textPrimary,
                            fontSize = 13.sp,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    showSearchDialog = false
                                    onOpenTasks()
                                }
                                .padding(vertical = 5.dp)
                        )
                    }
                    matchedProjects.forEach {
                        Text(
                            text = "Project: ${it.title}",
                            color = p.accentPrimary,
                            fontSize = 13.sp,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    showSearchDialog = false
                                    onOpenSprints()
                                }
                                .padding(vertical = 5.dp)
                        )
                    }
                    matchedContacts.forEach {
                        Text(
                            text = "Contact: ${it.name}",
                            color = p.info,
                            fontSize = 13.sp,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    showSearchDialog = false
                                    onOpenModules("Contacts")
                                }
                                .padding(vertical = 5.dp)
                        )
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showSearchDialog = false }) { Text("Close", color = p.accentPrimary) }
            }
        )
    }

    if (showNotificationsDialog) {
        AlertDialog(
            onDismissRequest = { showNotificationsDialog = false },
            containerColor = p.surface,
            title = { Text("Notifications & Approvals", color = p.textPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (pendingActions.isEmpty()) {
                        Text("All caught up. No pending AI approvals.", color = p.textSecondary, fontSize = 13.sp)
                    } else {
                        pendingActions.take(4).forEach { act ->
                            Text("• ${act.title} (${act.agentName})", color = p.textPrimary, fontSize = 12.sp)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        showNotificationsDialog = false
                        if (pendingActions.isNotEmpty()) onOpenAI()
                    }
                ) {
                    Text(if (pendingActions.isNotEmpty()) "Review in AI" else "Close", color = p.accentPrimary)
                }
            }
        )
    }
}

@Composable
private fun QuickModuleTile(
    label: String,
    icon: ImageVector,
    tint: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val p = DayosThemeColors.palette
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(p.card)
            .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
            .clickable { onClick() }
            .padding(vertical = 12.dp, horizontal = 4.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(tint.copy(alpha = 0.14f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = label, tint = tint, modifier = Modifier.size(18.dp))
        }
        Spacer(modifier = Modifier.height(6.dp))
        Text(label, color = p.textPrimary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
    }
}
