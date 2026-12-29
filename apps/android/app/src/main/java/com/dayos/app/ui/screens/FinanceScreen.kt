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
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Add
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
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.DayosViewModel
import com.dayos.app.ui.components.EmptyStateCard
import com.dayos.app.ui.components.OrangeWaveChart

@Composable
fun FinanceScreen(
    vm: DayosViewModel,
    onBack: () -> Unit,
    onAddExpense: () -> Unit,
    onOpenKhata: () -> Unit
) {
    val p = DayosThemeColors.palette
    val summary by vm.financeSummary.collectAsState()
    val accounts by vm.accounts.collectAsState()
    val transactions by vm.transactions.collectAsState()
    var selectedTab by remember { mutableStateOf("Overview") }
    var timeframe by remember { mutableStateOf("1M") }

    val totalBalanceRupees = if (accounts.isNotEmpty()) {
        accounts.sumOf { it.balanceMinor } / 100.0
    } else {
        ((summary?.totalIncomeMinor ?: 0L) - (summary?.thisMonthTotalSpentMinor ?: 0L)) / 100.0
    }
    val incomeRupees = (summary?.totalIncomeMinor ?: 0L) / 100.0
    val spentRupees = (summary?.thisMonthTotalSpentMinor ?: 0L) / 100.0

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
                Text("Finance", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = p.textPrimary)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = onOpenKhata) {
                    Text("Khata", color = p.accentPrimary, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                }
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(p.accentPrimary)
                        .clickable { onAddExpense() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Add Transaction", tint = Color.White, modifier = Modifier.size(20.dp))
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Overview | Insights segmented pills
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(p.card)
                .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                .padding(4.dp)
        ) {
            listOf("Overview", "Insights").forEach { tab ->
                val isSelected = selectedTab == tab
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(if (isSelected) p.accentPrimary else Color.Transparent)
                        .clickable { selectedTab = tab }
                        .padding(vertical = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = tab,
                        color = if (isSelected) Color.White else p.textSecondary,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(bottom = 24.dp)
        ) {
            item {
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
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Total Balance", color = p.textSecondary, fontSize = 12.sp)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(p.success.copy(alpha = 0.14f))
                                .padding(horizontal = 8.dp, vertical = 3.dp)
                        ) {
                            Text("${summary?.budgetUsedPercent ?: 0}% used", color = p.success, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("₹${"%.2f".format(totalBalanceRupees)}", color = p.textPrimary, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.height(12.dp))

                    val chartPts = remember(transactions, timeframe) {
                        if (transactions.size >= 3) {
                            val maxAmt = (transactions.maxOfOrNull { it.amountMinor } ?: 1L).coerceAtLeast(1L)
                            transactions.take(7).reversed().map { (it.amountMinor.toFloat() / maxAmt.toFloat()) }
                        } else {
                            listOf(0.35f, 0.58f, 0.42f, 0.78f, 0.52f, 0.88f)
                        }
                    }
                    OrangeWaveChart(
                        points = chartPts,
                        accentColor = p.accentPrimary,
                        modifier = Modifier.fillMaxWidth().height(72.dp)
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        listOf("1W", "1M", "3M", "6M", "1Y").forEach { tf ->
                            val sel = timeframe == tf
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (sel) p.accentPrimary else Color.Transparent)
                                    .clickable { timeframe = tf }
                                    .padding(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text(tf, color = if (sel) Color.White else p.textMuted, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }

            // 2-Column Income vs Expense Cards
            item {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(p.tintMint)
                            .border(1.dp, p.success.copy(alpha = 0.25f), RoundedCornerShape(16.dp))
                            .padding(14.dp)
                    ) {
                        Text("Income", color = p.textSecondary, fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("₹${"%.0f".format(incomeRupees)}", color = p.success, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    }
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(16.dp))
                            .background(p.tintPeach)
                            .border(1.dp, p.accentPrimary.copy(alpha = 0.25f), RoundedCornerShape(16.dp))
                            .padding(14.dp)
                    ) {
                        Text("Expense", color = p.textSecondary, fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("₹${"%.0f".format(spentRupees)}", color = p.danger, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }

            // Connected Accounts Strip
            if (accounts.isNotEmpty()) {
                item {
                    Text("Accounts", color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        accounts.forEach { acc ->
                            Column(
                                modifier = Modifier
                                    .width(150.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(p.card)
                                    .border(1.dp, p.borderSubtle, RoundedCornerShape(14.dp))
                                    .padding(12.dp)
                            ) {
                                Text(acc.name, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                Text(acc.accountType, color = p.textMuted, fontSize = 10.sp)
                                Spacer(modifier = Modifier.height(6.dp))
                                Text("₹${"%.0f".format(acc.balanceMinor / 100.0)}", color = p.accentPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            item {
                Text("Recent Transactions", color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            }

            if (transactions.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.AccountBalanceWallet,
                        title = "No transactions yet",
                        subtitle = "Record an expense or income to track your monthly budget in paise precision.",
                        actionLabel = "+ Record Transaction",
                        onAction = onAddExpense
                    )
                }
            } else {
                items(transactions, key = { it.id }) { tx ->
                    val isIncome = tx.transactionType.equals("INCOME", ignoreCase = true)
                    val rupees = tx.amountMinor / 100.0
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
                            Text(tx.description, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            Text(tx.category, color = p.textMuted, fontSize = 11.sp)
                        }
                        Text(
                            text = "${if (isIncome) "+" else "-"}₹${"%.2f".format(rupees)}",
                            color = if (isIncome) p.success else p.danger,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}
