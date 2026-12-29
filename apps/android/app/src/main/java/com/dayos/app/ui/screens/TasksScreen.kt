package com.dayos.app.ui.screens

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckBox
import androidx.compose.material.icons.filled.CheckBoxOutlineBlank
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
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

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun TasksScreen(
    vm: DayosViewModel,
    onBack: () -> Unit,
    onAddTask: () -> Unit
) {
    val p = DayosThemeColors.palette
    val tasks by vm.tasks.collectAsState()
    var filter by remember { mutableStateOf("Today") }

    val filtered = remember(tasks, filter) {
        when (filter) {
            "Today" -> tasks.filter { !it.isCompleted }
            "Upcoming" -> tasks.filter { !it.isCompleted && (it.priority == "MEDIUM" || it.priority == "LOW") }
            "Done" -> tasks.filter { it.isCompleted }
            else -> tasks
        }
    }

    val openCount = tasks.count { !it.isCompleted }
    val doneCount = tasks.count { it.isCompleted }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
            .padding(horizontal = 20.dp)
    ) {
        Spacer(modifier = Modifier.height(16.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = p.textSecondary)
                }
                Column {
                    Text("Tasks", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = p.textPrimary)
                    Text("$openCount open · $doneCount completed", fontSize = 12.sp, color = p.textMuted)
                }
            }
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(p.accentPrimary)
                    .clickable { onAddTask() },
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Add, contentDescription = "Add Task", tint = Color.White, modifier = Modifier.size(20.dp))
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(p.card)
                .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                .padding(4.dp)
        ) {
            listOf("Today", "Upcoming", "Done").forEach { chip ->
                val selected = filter == chip
                val bg by animateColorAsState(
                    targetValue = if (selected) p.accentPrimary else Color.Transparent,
                    animationSpec = tween(160),
                    label = "task_chip_bg"
                )
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(bg)
                        .clickable { filter = chip }
                        .padding(vertical = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = chip,
                        color = if (selected) Color.White else p.textSecondary,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        if (filtered.isEmpty()) {
            EmptyStateCard(
                icon = Icons.Default.CheckCircle,
                title = "No tasks in this view",
                subtitle = "Create a task to track your priorities and deadlines.",
                actionLabel = "+ Add Task",
                onAction = onAddTask
            )
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                contentPadding = PaddingValues(bottom = 16.dp)
            ) {
                items(filtered, key = { it.id }) { task ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .animateItemPlacement(tween(200))
                            .animateContentSize()
                            .clip(RoundedCornerShape(14.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(14.dp))
                            .clickable { vm.toggleTask(task) }
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = if (task.isCompleted) Icons.Default.CheckBox else Icons.Default.CheckBoxOutlineBlank,
                            contentDescription = null,
                            tint = if (task.isCompleted) p.success else p.textMuted,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = task.title,
                                color = if (task.isCompleted) p.textMuted else p.textPrimary,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Medium
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${task.priority.lowercase().replaceFirstChar { it.uppercase() }} · ${task.status.lowercase().replaceFirstChar { it.uppercase() }}",
                                color = if (task.priority == "HIGH" || task.priority == "URGENT") p.accentPrimary else p.textMuted,
                                fontSize = 11.sp
                            )
                        }
                        IconButton(onClick = { vm.deleteTask(task) }) {
                            Icon(Icons.Default.DeleteOutline, contentDescription = "Delete", tint = p.textMuted, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))
        OutlinedButton(
            onClick = onAddTask,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp),
            shape = RoundedCornerShape(14.dp)
        ) {
            Icon(Icons.Default.Add, contentDescription = null, tint = p.accentPrimary, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("Add Task", color = p.textPrimary, fontWeight = FontWeight.SemiBold)
        }
        Spacer(modifier = Modifier.height(16.dp))
    }
}
