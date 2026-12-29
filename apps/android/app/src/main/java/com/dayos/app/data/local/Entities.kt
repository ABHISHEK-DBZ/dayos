package com.dayos.app.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

@Entity(tableName = "tasks")
data class TaskEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String,
    val description: String? = null,
    val status: String = "TODO",
    val priority: String = "MEDIUM",
    val dueDate: String? = null,
    val projectId: String? = null,
    val projectTitle: String? = null,
    val isCompleted: Boolean = false,
    val isDirty: Boolean = false,
    val localUpdatedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "projects")
data class ProjectEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String,
    val description: String? = null,
    val category: String = "PERSONAL",
    val status: String = "ACTIVE",
    val color: String = "#7C3AED",
    val progressPercent: Int = 0,
    val taskCount: Int = 0,
    val completedTaskCount: Int = 0,
    val deadline: String? = null
)

@Entity(tableName = "transactions")
data class TransactionEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val accountId: String = "default",
    val description: String,
    val category: String,
    val amountMinor: Long, // in paise
    val transactionType: String = "EXPENSE",
    val transactionDate: Long = System.currentTimeMillis(),
    val dateLabel: String = "",
    val isDirty: Boolean = false
)

@Entity(tableName = "khata_loans")
data class KhataLoanEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val contactName: String,
    val direction: String, // LENT or BORROWED
    val amountMinor: Long,
    val settledAmountMinor: Long = 0,
    val remainingMinor: Long = amountMinor,
    val status: String = "PENDING",
    val notes: String? = null,
    val isDirty: Boolean = false
)

@Entity(tableName = "calendar_events")
data class CalendarEventEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val title: String,
    val description: String? = null,
    val eventType: String = "PERSONAL",
    val startTime: String,
    val endTime: String,
    val location: String? = null
)
