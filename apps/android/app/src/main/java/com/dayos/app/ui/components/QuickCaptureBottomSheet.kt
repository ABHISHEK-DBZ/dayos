package com.dayos.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.theme.DayosThemeColors

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuickCaptureBottomSheet(
    onDismiss: () -> Unit,
    onSelectAction: (String) -> Unit
) {
    val p = DayosThemeColors.palette
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = p.surface,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp, vertical = 12.dp)
        ) {
            Text(
                text = "Quick capture",
                fontSize = 18.sp,
                fontWeight = FontWeight.SemiBold,
                color = p.textPrimary
            )
            Spacer(modifier = Modifier.height(14.dp))

            val captureOptions = listOf(
                Pair("Voice Command", Icons.Default.Mic),
                Pair("Add Task", Icons.Default.CheckCircle),
                Pair("Record Expense", Icons.Default.AccountBalanceWallet),
                Pair("Create Note", Icons.Default.Description),
                Pair("Schedule Event", Icons.Default.CalendarToday),
                Pair("Scan Receipt", Icons.Default.DocumentScanner)
            )

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                captureOptions.forEach { (label, icon) ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(12.dp))
                            .clickable {
                                onSelectAction(label)
                                onDismiss()
                            }
                            .padding(vertical = 12.dp, horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = label,
                            tint = p.textSecondary,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(
                            text = label,
                            color = p.textPrimary,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(24.dp))
        }
    }
}
