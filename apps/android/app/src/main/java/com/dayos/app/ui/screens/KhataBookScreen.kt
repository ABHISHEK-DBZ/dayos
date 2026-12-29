package com.dayos.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.data.local.KhataLoanEntity
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.EmptyStateCard
import com.dayos.app.ui.components.OrangeWaveChart
import com.dayos.app.ui.components.SwipeToConfirmSlider

@Composable
fun KhataBookScreen(
    vm: DayosViewModel,
    onBack: () -> Unit
) {
    val p = DayosThemeColors.palette
    val loans by vm.khataLoans.collectAsState()
    var activeTab by remember { mutableStateOf("Overview") }
    var showAddDialog by remember { mutableStateOf(false) }
    var settlingLoan by remember { mutableStateOf<KhataLoanEntity?>(null) }

    val totalLent = loans.filter { it.direction == "LENT" }.sumOf { it.remainingMinor } / 100.0
    val totalBorrowed = loans.filter { it.direction == "BORROWED" }.sumOf { it.remainingMinor } / 100.0
    val netBalance = totalLent - totalBorrowed

    val filtered = remember(loans, activeTab) {
        when (activeTab) {
            "Split" -> loans.filter { it.remainingMinor > 0 }
            "Ledger" -> loans.filter { it.remainingMinor == 0L || it.status == "SETTLED" }
            else -> loans
        }
    }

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
                Text("Khata Book", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = p.textPrimary)
            }
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(p.accentPrimary)
                    .clickable { showAddDialog = true },
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Add, contentDescription = "Add Khata", tint = Color.White, modifier = Modifier.size(20.dp))
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Overview | Split | Ledger orange pill tabs
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(p.card)
                .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                .padding(4.dp)
        ) {
            listOf("Overview", "Split", "Ledger").forEach { tab ->
                val selected = activeTab == tab
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(if (selected) p.accentPrimary else Color.Transparent)
                        .clickable { activeTab = tab }
                        .padding(vertical = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(tab, color = if (selected) Color.White else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Khata Hero Card with OrangeWaveChart (matching design sheet)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(
                    Brush.linearGradient(
                        listOf(p.card, p.accentPrimary.copy(alpha = if (p.isDark) 0.16f else 0.08f))
                    )
                )
                .border(1.dp, p.borderSubtle, RoundedCornerShape(20.dp))
                .padding(18.dp)
        ) {
            Text("Total Balance", color = p.textSecondary, fontSize = 12.sp)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${if (netBalance >= 0) "+" else "-"}₹${"%.0f".format(kotlin.math.abs(netBalance))}",
                    color = p.textPrimary,
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold
                )
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(p.accentPrimary.copy(alpha = 0.18f))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = if (totalBorrowed > 0) "You owe ₹${"%.0f".format(totalBorrowed)}" else "Owed ₹${"%.0f".format(totalLent)}",
                        color = p.accentPrimary,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
            Spacer(modifier = Modifier.height(10.dp))
            OrangeWaveChart(
                points = listOf(0.4f, 0.7f, 0.5f, 0.82f, 0.6f, 0.9f),
                accentColor = p.accentPrimary,
                modifier = Modifier.fillMaxWidth().height(56.dp)
            )
        }

        Spacer(modifier = Modifier.height(14.dp))

        if (filtered.isEmpty()) {
            EmptyStateCard(
                icon = Icons.Default.Receipt,
                title = "No Khata records in this view",
                subtitle = "Log money lent or borrowed with friends and settle with a swipe.",
                actionLabel = "+ Add Khata Entry",
                onAction = { showAddDialog = true }
            )
        } else {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                contentPadding = PaddingValues(bottom = 24.dp)
            ) {
                items(filtered, key = { it.id }) { loan ->
                    val isLent = loan.direction == "LENT"
                    val remaining = loan.remainingMinor / 100.0
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(p.card)
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(14.dp))
                            .padding(14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(loan.contactName, color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${loan.direction.lowercase().replaceFirstChar { it.uppercase() }} · ${loan.status.lowercase().replaceFirstChar { it.uppercase() }}",
                                color = if (isLent) p.success else p.danger,
                                fontSize = 11.sp
                            )
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text("₹${"%.2f".format(remaining)}", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            if (loan.remainingMinor > 0) {
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "Settle",
                                    color = Color.White,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(p.accentPrimary)
                                        .clickable { settlingLoan = loan }
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    settlingLoan?.let { loan ->
        val remaining = loan.remainingMinor / 100.0
        AlertDialog(
            onDismissRequest = { settlingLoan = null },
            containerColor = p.surface,
            title = { Text("Settle with ${loan.contactName}", color = p.textPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column {
                    Text("Amount: ₹${"%.2f".format(remaining)}", color = p.textSecondary, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(14.dp))
                    SwipeToConfirmSlider(
                        label = "Swipe right to settle",
                        confirmedLabel = "Settled",
                        onConfirmed = {
                            vm.settleKhataLoan(loan.id, remaining)
                            settlingLoan = null
                        }
                    )
                }
            },
            confirmButton = {},
            dismissButton = {
                TextButton(onClick = { settlingLoan = null }) { Text("Cancel", color = p.textMuted) }
            }
        )
    }

    if (showAddDialog) {
        var contact by remember { mutableStateOf("") }
        var amountText by remember { mutableStateOf("") }
        var direction by remember { mutableStateOf("LENT") }

        val fieldColors = OutlinedTextFieldDefaults.colors(
            focusedTextColor = p.textPrimary,
            unfocusedTextColor = p.textPrimary,
            focusedBorderColor = p.accentPrimary,
            unfocusedBorderColor = p.borderDefault,
            focusedLabelColor = p.accentPrimary,
            unfocusedLabelColor = p.textMuted
        )

        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            containerColor = p.surface,
            title = { Text("New Khata entry", color = p.textPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Column {
                    OutlinedTextField(
                        value = contact,
                        onValueChange = { contact = it },
                        label = { Text("Contact name") },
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
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("LENT", "BORROWED").forEach { dir ->
                            FilterChip(
                                selected = direction == dir,
                                onClick = { direction = dir },
                                label = { Text(dir, fontSize = 11.sp, maxLines = 1) }
                            )
                        }
                    }
                }
            },
            confirmButton = {
                val amt = amountText.toDoubleOrNull() ?: 0.0
                Button(
                    onClick = {
                        vm.createKhataLoan(contact, direction, amt)
                        showAddDialog = false
                    },
                    enabled = contact.isNotBlank() && amt > 0.0,
                    colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
                ) {
                    Text("Save")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) { Text("Cancel", color = p.textMuted) }
            }
        )
    }
}
