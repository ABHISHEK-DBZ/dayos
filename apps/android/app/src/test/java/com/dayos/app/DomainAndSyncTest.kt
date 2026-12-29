package com.dayos.app

import com.dayos.app.data.local.TaskEntity
import com.dayos.app.data.local.TransactionEntity
import com.dayos.app.data.local.KhataLoanEntity
import com.dayos.app.data.remote.ContactDto
import com.dayos.app.data.remote.CourseDto
import com.dayos.app.data.remote.SessionManager
import com.dayos.app.data.remote.SyncPushRequest
import com.dayos.app.data.remote.SyncTaskItem
import com.dayos.app.data.remote.SyncTransactionItem
import com.google.gson.Gson
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.UUID

class DomainAndSyncTest {

    @Test
    fun testTaskOfflineCreationAndDirtyState() {
        val taskId = UUID.randomUUID().toString()
        val task = TaskEntity(
            id = taskId,
            title = "Offline Capture Task",
            priority = "HIGH",
            isCompleted = false,
            isDirty = true,
            localUpdatedAt = System.currentTimeMillis()
        )

        assertFalse(task.isCompleted)
        assertTrue(task.isDirty)
        assertEquals("Offline Capture Task", task.title)
    }

    @Test
    fun testTransactionIntegerPrecisionPaise() {
        // ₹350.50 should be stored strictly as 35050 paise
        val amountInRupees = 350.50
        val amountMinor = (amountInRupees * 100).toLong()
        assertEquals(35050L, amountMinor)

        val tx = TransactionEntity(
            id = UUID.randomUUID().toString(),
            category = "Food",
            amountMinor = amountMinor,
            description = "Team Lunch",
            transactionType = "EXPENSE",
            isDirty = true,
            transactionDate = System.currentTimeMillis()
        )

        assertEquals(35050L, tx.amountMinor)
        assertEquals("Food", tx.category)
        assertTrue(tx.isDirty)
    }

    @Test
    fun testKhataLoanPartialSettlementMath() {
        // ₹2,000 lent (200000 paise)
        val initialLentMinor = 200000L
        val partialSettlementMinor = 50000L // ₹500 returned

        val remainingMinor = initialLentMinor - partialSettlementMinor
        assertEquals(150000L, remainingMinor)

        val khata = KhataLoanEntity(
            id = UUID.randomUUID().toString(),
            contactName = "Rohan",
            direction = "LENT",
            amountMinor = initialLentMinor,
            settledAmountMinor = partialSettlementMinor,
            status = if (remainingMinor == 0L) "SETTLED" else "PARTIAL",
            isDirty = true
        )

        assertEquals(200000L, khata.amountMinor)
        assertEquals(50000L, khata.settledAmountMinor)
        assertEquals("PARTIAL", khata.status)
        assertTrue(khata.isDirty)
    }

    @Test
    fun testSyncDeduplicationKeyIntegrity() {
        val uniqueClientId = UUID.randomUUID().toString()
        val syncQueue = mutableSetOf<String>()

        // Push 1
        val addedFirst = syncQueue.add(uniqueClientId)
        assertTrue(addedFirst)

        // Duplicate retry (network reconnection)
        val addedSecond = syncQueue.add(uniqueClientId)
        assertFalse("Duplicate sync push must be rejected by client set or server idempotency key", addedSecond)
    }

    @Test
    fun testNormalizeBaseUrl() {
        assertEquals("http://10.0.2.2:8000/", SessionManager.normalizeBaseUrl("10.0.2.2:8000"))
        assertEquals("http://192.168.1.10:8000/", SessionManager.normalizeBaseUrl("http://192.168.1.10:8000"))
        assertEquals("https://api.dayos.ai/", SessionManager.normalizeBaseUrl("https://api.dayos.ai/"))
        assertEquals("https://d1znw1qz8kv4qf.cloudfront.net/", SessionManager.normalizeBaseUrl("https://d1znw1qz8kv4qf.cloudfront.net"))
    }

    @Test
    fun testCourseAndContactDtoDeserialization() {
        val gson = Gson()
        val courseJson = """{"id":"c1","code":"EC301","name":"VLSI Design","faculty":"Prof. R. More","room":"B-207","timing":"10:15","attendance_percent":86,"assignments_pending":2}"""
        val course = gson.fromJson(courseJson, CourseDto::class.java)
        assertEquals("VLSI Design", course.name)
        assertEquals("Prof. R. More", course.faculty)
        assertEquals(86, course.attendancePercent)

        val contactJson = """{"id":"ct1","name":"Prof. S. Kulkarni","organization":"Electronics Dept.","role":"Professor","category":"ACADEMIC"}"""
        val contact = gson.fromJson(contactJson, ContactDto::class.java)
        assertEquals("Prof. S. Kulkarni", contact.name)
        assertEquals("Electronics Dept.", contact.organization)
    }

    @Test
    fun testSyncPushPayloadMapping() {
        val payload = SyncPushRequest(
            tasks = listOf(SyncTaskItem(title = "Offline task", priority = "HIGH")),
            transactions = listOf(SyncTransactionItem(category = "Food", amountMinor = 25000L, description = "Lunch"))
        )
        assertEquals(1, payload.tasks.size)
        assertEquals(25000L, payload.transactions.first().amountMinor)
    }
}
