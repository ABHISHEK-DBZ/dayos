package com.dayos.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.AnimatedThemeSwitch
import com.dayos.app.ui.components.CelestialOrbCanvas
import com.dayos.app.ui.components.EmptyStateCard

@Composable
fun WorkspaceModulesScreen(
    vm: DayosViewModel,
    initialTab: String = "College",
    onBack: () -> Unit
) {
    val p = DayosThemeColors.palette
    var selectedTab by remember(initialTab) { mutableStateOf(initialTab) }
    val inbox by vm.inbox.collectAsState()
    val meetings by vm.meetings.collectAsState()
    val contacts by vm.contacts.collectAsState()
    val courses by vm.courses.collectAsState()
    val documents by vm.documents.collectAsState()
    val automations by vm.automations.collectAsState()
    val projects by vm.projects.collectAsState()
    val musicState by vm.musicState.collectAsState()
    val integrations by vm.integrations.collectAsState()
    val isDarkMode by vm.isDarkMode.collectAsState()

    // Interactive sub-filters & dialogs
    var collegeTab by remember { mutableStateOf("Overview") }
    var inboxTab by remember { mutableStateOf("All") }
    var meetingsTab by remember { mutableStateOf("Upcoming") }
    var docsTab by remember { mutableStateOf("All") }
    var hackathonsTab by remember { mutableStateOf("Explore") }
    var exploreTab by remember { mutableStateOf("Templates") }
    var contactSearch by remember { mutableStateOf("") }
    var musicPlaying by remember { mutableStateOf(false) }
    var trackIdx by remember { mutableStateOf(0) }

    var showAddCourse by remember { mutableStateOf(false) }
    var showAddContact by remember { mutableStateOf(false) }
    var showAddDoc by remember { mutableStateOf(false) }
    var showAddAuto by remember { mutableStateOf(false) }
    var showAddMeeting by remember { mutableStateOf(false) }

    val tabs = listOf(
        "College", "Inbox", "Meetings", "Contacts", "Documents",
        "Hackathons", "Automations", "Integrations", "Explore", "Music", "Customization"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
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
                Text(selectedTab, color = p.textPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                val canCreate = selectedTab in listOf("College", "Contacts", "Documents", "Automations", "Meetings")
                if (canCreate) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(p.accentPrimary)
                            .clickable {
                                when (selectedTab) {
                                    "College" -> showAddCourse = true
                                    "Contacts" -> showAddContact = true
                                    "Documents" -> showAddDoc = true
                                    "Automations" -> showAddAuto = true
                                    "Meetings" -> showAddMeeting = true
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Add, contentDescription = "Add", tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }
                IconButton(onClick = { vm.refreshAll() }) {
                    Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = p.accentPrimary)
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            tabs.forEach { tab ->
                val selected = selectedTab == tab
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (selected) p.accentPrimary else p.card)
                        .border(1.dp, if (selected) p.accentPrimary else p.borderSubtle, RoundedCornerShape(10.dp))
                        .clickable { selectedTab = tab }
                        .padding(horizontal = 12.dp, vertical = 7.dp)
                ) {
                    Text(
                        text = tab,
                        color = if (selected) Color.White else p.textSecondary,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        AnimatedContent(
            targetState = selectedTab,
            transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(130)) },
            label = "hub_tab"
        ) { tab ->
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                contentPadding = PaddingValues(bottom = 24.dp)
            ) {
                when (tab) {
                    "College" -> {
                        item {
                            SegmentedStrip(listOf("Overview", "Attendance", "Notes"), collegeTab) { collegeTab = it }
                            Spacer(modifier = Modifier.height(12.dp))
                            val avg = if (courses.isNotEmpty()) courses.map { it.attendancePercent }.average().toInt() else 86
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(p.card)
                                    .border(1.dp, p.borderSubtle, RoundedCornerShape(18.dp))
                                    .padding(16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(modifier = Modifier.size(56.dp), contentAlignment = Alignment.Center) {
                                    Canvas(modifier = Modifier.fillMaxSize()) {
                                        drawArc(p.borderDefault, 0f, 360f, false, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round))
                                        drawArc(p.success, -90f, 360f * (avg.coerceIn(0, 100) / 100f), false, style = Stroke(6.dp.toPx(), cap = StrokeCap.Round))
                                    }
                                }
                                Spacer(modifier = Modifier.width(14.dp))
                                Column {
                                    Text("$avg% Attendance", color = p.textPrimary, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                                    Text("${courses.size} enrolled courses", color = p.textSecondary, fontSize = 12.sp)
                                }
                            }
                        }
                        if (courses.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.School,
                                    title = "No courses yet",
                                    subtitle = "Add your college courses to track attendance and assignments.",
                                    actionLabel = "+ Add Course",
                                    onAction = { showAddCourse = true }
                                )
                            }
                        } else {
                            items(courses, key = { it.id }) { c ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(c.code, color = p.accentPrimary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            Text(c.name, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                            val meta = listOfNotNull(c.faculty, c.room, c.timing).joinToString(" · ")
                                            if (meta.isNotBlank()) Text(meta, color = p.textSecondary, fontSize = 11.sp)
                                        }
                                        Text("${c.attendancePercent}%", color = if (c.attendancePercent >= 75) p.success else p.danger, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }

                    "Inbox" -> {
                        item {
                            SegmentedStrip(listOf("All", "Unread", "Mentions"), inboxTab) { inboxTab = it }
                        }
                        val shown = when (inboxTab) {
                            "Unread" -> inbox.filter { !it.isRead }
                            else -> inbox
                        }
                        if (shown.isEmpty()) {
                            item { ModuleEmpty("Inbox") { vm.refreshAll() } }
                        } else {
                            items(shown, key = { it.id }) { msg ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text(msg.sender, color = p.info, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                        Text(msg.tag, color = p.accentPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(msg.subject, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                    if (!msg.preview.isNullOrBlank()) {
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Text(msg.preview, color = p.textSecondary, fontSize = 12.sp, maxLines = 2)
                                    }
                                }
                            }
                        }
                    }

                    "Meetings" -> {
                        item {
                            SegmentedStrip(listOf("Upcoming", "Past"), meetingsTab) { meetingsTab = it }
                        }
                        if (meetings.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Videocam,
                                    title = "No meetings scheduled",
                                    subtitle = "Schedule Google Meet or Zoom syncs and keep AI summaries.",
                                    actionLabel = "+ Schedule Meeting",
                                    onAction = { showAddMeeting = true }
                                )
                            }
                        } else {
                            items(meetings, key = { it.id }) { m ->
                                ModuleCard {
                                    Text(m.platform, color = p.info, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(m.title, color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                                    if (!m.summary.isNullOrBlank()) {
                                        Spacer(modifier = Modifier.height(4.dp))
                                        Text(m.summary, color = p.textSecondary, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                    }

                    "Contacts" -> {
                        item {
                            OutlinedTextField(
                                value = contactSearch,
                                onValueChange = { contactSearch = it },
                                placeholder = { Text("Search contacts...") },
                                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedTextColor = p.textPrimary,
                                    unfocusedTextColor = p.textPrimary,
                                    focusedBorderColor = p.accentPrimary,
                                    unfocusedBorderColor = p.borderDefault
                                )
                            )
                        }
                        val shown = contacts.filter {
                            contactSearch.isBlank() ||
                                it.name.contains(contactSearch, ignoreCase = true) ||
                                (it.organization ?: "").contains(contactSearch, ignoreCase = true)
                        }
                        if (shown.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.People,
                                    title = "No contacts found",
                                    subtitle = "Add mentors, teammates, and Khata peers.",
                                    actionLabel = "+ Add Contact",
                                    onAction = { showAddContact = true }
                                )
                            }
                        } else {
                            items(shown, key = { it.id }) { ct ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(ct.name, color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                                            val sub = listOfNotNull(ct.role, ct.organization).joinToString(" · ")
                                            if (sub.isNotBlank()) Text(sub, color = p.accentPrimary, fontSize = 12.sp)
                                            if (!ct.email.isNullOrBlank()) Text(ct.email, color = p.textSecondary, fontSize = 11.sp)
                                        }
                                        IconButton(onClick = { vm.deleteContact(ct.id) }) {
                                            Icon(Icons.Default.DeleteOutline, contentDescription = "Delete", tint = p.textMuted, modifier = Modifier.size(18.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }

                    "Documents" -> {
                        item {
                            SegmentedStrip(listOf("All", "PDFs", "Notes", "Others"), docsTab) { docsTab = it }
                        }
                        val shown = when (docsTab) {
                            "PDFs" -> documents.filter { it.docType.contains("PDF", ignoreCase = true) }
                            "Notes" -> documents.filter { it.docType.contains("Note", ignoreCase = true) || it.docType.contains("Markdown", ignoreCase = true) }
                            else -> documents
                        }
                        if (shown.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Description,
                                    title = "No documents yet",
                                    subtitle = "Store lecture notes, pitch decks, and specs.",
                                    actionLabel = "+ Add Document",
                                    onAction = { showAddDoc = true }
                                )
                            }
                        } else {
                            items(shown, key = { it.id }) { doc ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text(doc.category, color = p.accentPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                        Text(doc.sizeLabel ?: doc.docType, color = p.textMuted, fontSize = 10.sp)
                                    }
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(doc.title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }

                    "Hackathons" -> {
                        item {
                            SegmentedStrip(listOf("Explore", "Registered", "Past"), hackathonsTab) { hackathonsTab = it }
                        }
                        val hackProjects = projects.filter { it.category.equals("HACKATHON", ignoreCase = true) }
                        if (hackProjects.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.EmojiEvents,
                                    title = "No hackathons tracked yet",
                                    subtitle = "Create a Hackathon project or tap below to add SIH / Devfolio sprint.",
                                    actionLabel = "+ Track Hackathon",
                                    onAction = { vm.createProject("Hackathon Sprint", "HACKATHON", "Submission & demo build") }
                                )
                            }
                        } else {
                            items(hackProjects, key = { it.id }) { hp ->
                                ModuleCard {
                                    Text("HACKATHON · ${hp.status}", color = p.accentPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(hp.title, color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text("${hp.completedTaskCount}/${hp.taskCount} deliverables · ${hp.progressPercent}%", color = p.textSecondary, fontSize = 12.sp)
                                }
                            }
                        }
                    }

                    "Automations" -> {
                        if (automations.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Bolt,
                                    title = "No automations yet",
                                    subtitle = "Create trigger-action rules like Class Reminders or Daily Briefs.",
                                    actionLabel = "+ Create Automation",
                                    onAction = { showAddAuto = true }
                                )
                            }
                        } else {
                            items(automations, key = { it.id }) { auto ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(auto.name, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                            if (!auto.description.isNullOrBlank()) Text(auto.description, color = p.textSecondary, fontSize = 11.sp)
                                        }
                                        Switch(checked = auto.isActive, onCheckedChange = { vm.toggleAutomation(auto.id) })
                                    }
                                }
                            }
                        }
                    }

                    "Integrations" -> {
                        if (integrations.isEmpty()) {
                            item { ModuleEmpty("Integrations") { vm.refreshAll() } }
                        } else {
                            items(integrations, key = { it.provider }) { item ->
                                ModuleCard {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Column {
                                            Text(item.provider, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                            Text(item.connectedAccount ?: "Not linked", color = p.textSecondary, fontSize = 11.sp)
                                        }
                                        Text(
                                            text = item.status,
                                            color = if (item.status == "CONNECTED") p.success else p.textMuted,
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                            }
                        }
                    }

                    "Explore" -> {
                        item {
                            SegmentedStrip(listOf("Templates", "Resources", "Community"), exploreTab) { exploreTab = it }
                            Spacer(modifier = Modifier.height(12.dp))
                            val templates = listOf(
                                Triple("Study Planner", "Plan your semester", "Review lecture notes & assignments"),
                                Triple("Project Template", "Kickstart a new project", "Define MVP sprint milestones"),
                                Triple("Budget Tracker", "Manage monthly spend", "Audit monthly expenses & Khata"),
                                Triple("Focus Setup", "Deep work workflow", "90-min distraction-free focus block")
                            )
                            templates.chunked(2).forEach { pair ->
                                Row(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    pair.forEach { (title, sub, taskTitle) ->
                                        Column(
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(16.dp))
                                                .background(p.card)
                                                .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
                                                .clickable { vm.createTask(taskTitle, "MEDIUM", title) }
                                                .padding(14.dp)
                                        ) {
                                            Text(title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Text(sub, color = p.textSecondary, fontSize = 11.sp)
                                            Spacer(modifier = Modifier.height(8.dp))
                                            Text("Use ->", color = p.accentPrimary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                            }
                        }
                    }

                    "Music" -> {
                        item {
                            val tracks = musicState?.tracks.orEmpty()
                            val currentTrack = tracks.getOrNull(trackIdx.coerceIn(0, (tracks.size - 1).coerceAtLeast(0)))
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(22.dp))
                                    .background(p.card)
                                    .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                                    .padding(22.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                CelestialOrbCanvas(
                                    accentColor = p.accentPrimary,
                                    secondaryColor = p.accentSecondary,
                                    modifier = Modifier.size(180.dp)
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                Text(currentTrack?.title ?: "Focus Flow", color = p.textPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                Text(currentTrack?.artist ?: "DAYOS Focus Mix", color = p.textSecondary, fontSize = 13.sp)
                                Spacer(modifier = Modifier.height(18.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(24.dp), verticalAlignment = Alignment.CenterVertically) {
                                    IconButton(onClick = { if (tracks.isNotEmpty()) trackIdx = (trackIdx - 1 + tracks.size) % tracks.size }) {
                                        Icon(Icons.Default.SkipPrevious, contentDescription = "Previous", tint = p.textPrimary, modifier = Modifier.size(28.dp))
                                    }
                                    Box(
                                        modifier = Modifier
                                            .size(54.dp)
                                            .clip(CircleShape)
                                            .background(p.accentPrimary)
                                            .clickable { musicPlaying = !musicPlaying },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = if (musicPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                            contentDescription = "Play",
                                            tint = Color.White,
                                            modifier = Modifier.size(28.dp)
                                        )
                                    }
                                    IconButton(onClick = { if (tracks.isNotEmpty()) trackIdx = (trackIdx + 1) % tracks.size }) {
                                        Icon(Icons.Default.SkipNext, contentDescription = "Next", tint = p.textPrimary, modifier = Modifier.size(28.dp))
                                    }
                                }
                            }
                        }
                    }

                    "Customization" -> {
                        item {
                            ModuleCard {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Column {
                                        Text("Appearance", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                                        Text(if (isDarkMode) "Dark Obsidian Mode" else "Light Mode", color = p.textSecondary, fontSize = 12.sp)
                                    }
                                    AnimatedThemeSwitch(isDark = isDarkMode, onToggle = vm::toggleDarkMode)
                                }
                            }
                            Spacer(modifier = Modifier.height(10.dp))
                            ModuleCard {
                                Text("Quick Actions & Navigation", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text("Pull down from the top handle on Home for instant Quick Capture.", color = p.textSecondary, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showAddCourse) {
        var code by remember { mutableStateOf("") }
        var name by remember { mutableStateOf("") }
        var faculty by remember { mutableStateOf("") }
        SimpleCreateDialog(
            title = "Add Course",
            fields = listOf("Course code (e.g. CS301)" to code, "Course name" to name, "Faculty (optional)" to faculty),
            onValueChange = { idx, v -> when (idx) { 0 -> code = v; 1 -> name = v; 2 -> faculty = v } },
            onDismiss = { showAddCourse = false },
            onConfirm = {
                vm.createCourse(code, name, faculty, null, null)
                showAddCourse = false
            },
            canSubmit = code.isNotBlank() && name.isNotBlank()
        )
    }

    if (showAddContact) {
        var name by remember { mutableStateOf("") }
        var email by remember { mutableStateOf("") }
        var org by remember { mutableStateOf("") }
        SimpleCreateDialog(
            title = "Add Contact",
            fields = listOf("Full name" to name, "Email (optional)" to email, "Organization (optional)" to org),
            onValueChange = { idx, v -> when (idx) { 0 -> name = v; 1 -> email = v; 2 -> org = v } },
            onDismiss = { showAddContact = false },
            onConfirm = {
                vm.createContact(name, email, null, org, null)
                showAddContact = false
            },
            canSubmit = name.isNotBlank()
        )
    }

    if (showAddDoc) {
        var title by remember { mutableStateOf("") }
        var category by remember { mutableStateOf("COLLEGE") }
        SimpleCreateDialog(
            title = "Add Document",
            fields = listOf("Document title" to title, "Category (COLLEGE/STARTUP)" to category),
            onValueChange = { idx, v -> when (idx) { 0 -> title = v; 1 -> category = v } },
            onDismiss = { showAddDoc = false },
            onConfirm = {
                vm.createDocument(title, category.ifBlank { "PERSONAL" }, "Notes")
                showAddDoc = false
            },
            canSubmit = title.isNotBlank()
        )
    }

    if (showAddAuto) {
        var name by remember { mutableStateOf("") }
        var desc by remember { mutableStateOf("") }
        SimpleCreateDialog(
            title = "Create Automation",
            fields = listOf("Automation name" to name, "Description" to desc),
            onValueChange = { idx, v -> when (idx) { 0 -> name = v; 1 -> desc = v } },
            onDismiss = { showAddAuto = false },
            onConfirm = {
                vm.createAutomation(name, desc, "SCHEDULE", "NOTIFY")
                showAddAuto = false
            },
            canSubmit = name.isNotBlank()
        )
    }

    if (showAddMeeting) {
        var title by remember { mutableStateOf("") }
        var platform by remember { mutableStateOf("GOOGLE_MEET") }
        SimpleCreateDialog(
            title = "Schedule Meeting",
            fields = listOf("Meeting title" to title, "Platform (GOOGLE_MEET/ZOOM)" to platform),
            onValueChange = { idx, v -> when (idx) { 0 -> title = v; 1 -> platform = v } },
            onDismiss = { showAddMeeting = false },
            onConfirm = {
                vm.createMeeting(title, platform.ifBlank { "GOOGLE_MEET" }, null)
                showAddMeeting = false
            },
            canSubmit = title.isNotBlank()
        )
    }
}

@Composable
private fun SegmentedStrip(
    options: List<String>,
    selectedOption: String,
    onSelect: (String) -> Unit
) {
    val p = DayosThemeColors.palette
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(p.card)
            .border(1.dp, p.borderSubtle, RoundedCornerShape(20.dp))
            .padding(4.dp)
    ) {
        options.forEach { opt ->
            val selected = selectedOption == opt
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(16.dp))
                    .background(if (selected) p.accentPrimary else Color.Transparent)
                    .clickable { onSelect(opt) }
                    .padding(vertical = 7.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(opt, color = if (selected) Color.White else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
private fun SimpleCreateDialog(
    title: String,
    fields: List<Pair<String, String>>,
    onValueChange: (Int, String) -> Unit,
    onDismiss: () -> Unit,
    onConfirm: () -> Unit,
    canSubmit: Boolean
) {
    val p = DayosThemeColors.palette
    val colors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = p.textPrimary,
        unfocusedTextColor = p.textPrimary,
        focusedBorderColor = p.accentPrimary,
        unfocusedBorderColor = p.borderDefault
    )
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = p.surface,
        title = { Text(title, color = p.textPrimary, fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                fields.forEachIndexed { idx, (label, value) ->
                    OutlinedTextField(
                        value = value,
                        onValueChange = { onValueChange(idx, it) },
                        label = { Text(label) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        colors = colors
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = onConfirm,
                enabled = canSubmit,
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
private fun ModuleEmpty(name: String, onRefresh: () -> Unit) {
    EmptyStateCard(
        icon = Icons.Default.Apps,
        title = "No $name items yet",
        subtitle = "Sync with your live DAYOS workspace to load $name records.",
        actionLabel = "Refresh",
        onAction = onRefresh
    )
}

@Composable
private fun ModuleCard(content: @Composable ColumnScope.() -> Unit) {
    val p = DayosThemeColors.palette
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(p.card)
            .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
            .padding(14.dp),
        content = content
    )
}
