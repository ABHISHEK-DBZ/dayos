package com.dayos.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Event
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.EmptyStateCard
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.util.Locale

@Composable
fun CalendarScreen(
    vm: DayosViewModel,
    onAddEvent: () -> Unit,
    onAddTask: () -> Unit
) {
    val p = DayosThemeColors.palette
    val events by vm.calendarEvents.collectAsState()

    var rangeMode by remember { mutableStateOf("Week") }
    var selectedDayOffset by remember { mutableStateOf(-1) } // -1 = All
    val today = remember { LocalDate.now() }
    val weekStart = remember(today) { today }
    val weekEnd = remember(today) { today.plusDays(6) }
    val rangeFmt = remember { DateTimeFormatter.ofPattern("MMM d") }

    val filteredEvents = remember(events, selectedDayOffset, rangeMode) {
        when {
            rangeMode == "Day" -> {
                val target = today.plusDays(selectedDayOffset.coerceAtLeast(0).toLong()).toString()
                events.filter { it.startTime.startsWith(target) }
            }
            selectedDayOffset >= 0 -> {
                val target = today.plusDays(selectedDayOffset.toLong()).toString()
                events.filter { it.startTime.startsWith(target) }
            }
            else -> events
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
    ) {
        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Calendar", color = p.textPrimary, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconButton(onClick = {
                        selectedDayOffset = -1
                        rangeMode = "Week"
                    }) {
                        Icon(Icons.Default.CalendarMonth, contentDescription = "Show all", tint = p.textSecondary)
                    }
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(p.accentPrimary)
                            .clickable { onAddEvent() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Add, contentDescription = "Add Event", tint = Color.White, modifier = Modifier.size(20.dp))
                    }
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Month | Week | Day segmented pills
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(p.card)
                    .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                    .padding(4.dp)
            ) {
                listOf("Month", "Week", "Day").forEach { mode ->
                    val selected = rangeMode == mode
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(18.dp))
                            .background(if (selected) p.accentPrimary else Color.Transparent)
                            .clickable {
                                rangeMode = mode
                                if (mode == "Day" && selectedDayOffset < 0) selectedDayOffset = 0
                                if (mode == "Month") selectedDayOffset = -1
                            }
                            .padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = mode,
                            color = if (selected) Color.White else p.textSecondary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${weekStart.format(rangeFmt)} - ${weekEnd.format(rangeFmt)}",
                    color = p.textSecondary,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium
                )
                if (selectedDayOffset >= 0) {
                    Text(
                        text = "Show all (${events.size})",
                        color = p.accentPrimary,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.clickable { selectedDayOffset = -1 }
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // 7-Day Horizontal Week Strip (actually filters events!)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                (0..6).forEach { offset ->
                    val d = today.plusDays(offset.toLong())
                    val selected = selectedDayOffset == offset
                    Column(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (selected) p.accentPrimary else Color.Transparent)
                            .clickable {
                                selectedDayOffset = if (selectedDayOffset == offset) -1 else offset
                            }
                            .padding(horizontal = 9.dp, vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = d.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.getDefault()),
                            color = if (selected) Color.White else p.textMuted,
                            fontSize = 11.sp
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = "${d.dayOfMonth}",
                            color = if (selected) Color.White else p.textPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp)
        ) {
            AnimatedContent(
                targetState = filteredEvents,
                transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(130)) },
                label = "calendar_events"
            ) { list ->
                if (list.isEmpty()) {
                    EmptyStateCard(
                        icon = Icons.Default.Event,
                        title = if (selectedDayOffset >= 0) "No events on this day" else "No events scheduled",
                        subtitle = "Schedule a lecture, meeting, or deep-work block.",
                        actionLabel = "+ Schedule Event",
                        onAction = onAddEvent
                    )
                } else {
                    LazyColumn(
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        contentPadding = PaddingValues(bottom = 24.dp)
                    ) {
                        items(list, key = { it.id }) { ev ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.width(52.dp)) {
                                    Text(ev.startTime.substringAfter("T").take(5).ifBlank { "09:00" }, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                    Text(ev.endTime.substringAfter("T").take(5).ifBlank { "10:00" }, color = p.textMuted, fontSize = 11.sp)
                                }
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(p.card)
                                        .border(1.dp, p.borderSubtle, RoundedCornerShape(16.dp))
                                        .padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .width(3.dp)
                                            .height(34.dp)
                                            .clip(RoundedCornerShape(3.dp))
                                            .background(p.accentPrimary)
                                    )
                                    Spacer(modifier = Modifier.width(12.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(ev.title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                        Text(ev.location ?: ev.eventType, color = p.textSecondary, fontSize = 11.sp)
                                    }
                                }
                            }
                        }
                        item {
                            TextButton(onClick = onAddTask) {
                                Text("+ Quick capture task instead", color = p.accentPrimary, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}
