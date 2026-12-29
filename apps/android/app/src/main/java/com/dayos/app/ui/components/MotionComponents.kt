package com.dayos.app.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.theme.DayosThemeColors
import kotlin.math.roundToInt
import kotlin.math.sin

@Composable
fun AnimatedCounterText(
    targetValue: Int,
    prefix: String = "",
    suffix: String = "",
    color: Color,
    fontSizeSp: Int = 24,
    fontWeight: FontWeight = FontWeight.Bold
) {
    val animatedVal by animateIntAsState(
        targetValue = targetValue,
        animationSpec = tween(durationMillis = 480, easing = FastOutSlowInEasing),
        label = "counter_int"
    )
    Text(
        text = "$prefix$animatedVal$suffix",
        color = color,
        fontSize = fontSizeSp.sp,
        fontWeight = fontWeight
    )
}

@Composable
fun StaggeredEntrance(
    index: Int,
    content: @Composable () -> Unit
) {
    var visible by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { visible = true }
    val delay = (index * 30).coerceAtMost(180)
    val alpha by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(220, delayMillis = delay, easing = FastOutSlowInEasing),
        label = "stagger_alpha"
    )
    val offsetY by animateFloatAsState(
        targetValue = if (visible) 0f else 14f,
        animationSpec = tween(220, delayMillis = delay, easing = FastOutSlowInEasing),
        label = "stagger_y"
    )
    Box(
        modifier = Modifier.graphicsLayer {
            this.alpha = alpha
            translationY = offsetY
        }
    ) {
        content()
    }
}

@Composable
fun CelestialOrbCanvas(
    accentColor: Color,
    secondaryColor: Color = Color(0xFF7C3AED),
    modifier: Modifier = Modifier
) {
    val transition = rememberInfiniteTransition(label = "celestial_orb")
    val pulse by transition.animateFloat(
        initialValue = 0.94f,
        targetValue = 1.06f,
        animationSpec = infiniteRepeatable(
            animation = tween(2600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "orb_pulse"
    )
    val wavePhase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2 * Math.PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(5500, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "orb_wave"
    )

    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val center = Offset(w / 2f, h / 2f)
        val radius = (minOf(w, h) * 0.34f) * pulse

        // Ambient violet/orange halo
        drawCircle(
            brush = Brush.radialGradient(
                listOf(
                    accentColor.copy(alpha = 0.35f),
                    secondaryColor.copy(alpha = 0.16f),
                    Color.Transparent
                ),
                center = center,
                radius = radius * 1.9f
            ),
            radius = radius * 1.9f,
            center = center
        )

        // Glowing horizon wave passing behind orb
        val wavePath = Path()
        for (x in 0..w.toInt() step 8) {
            val nx = x / w
            val y = center.y + sin(nx * 4f + wavePhase) * (h * 0.09f)
            if (x == 0) wavePath.moveTo(0f, y) else wavePath.lineTo(x.toFloat(), y)
        }
        drawPath(
            path = wavePath,
            brush = Brush.horizontalGradient(
                listOf(Color.Transparent, accentColor.copy(alpha = 0.85f), Color.Transparent)
            ),
            style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
        )

        // Eclipse sphere body + bright orange rim
        drawCircle(
            brush = Brush.linearGradient(
                colors = listOf(Color(0xFF0E101C), Color(0xFF281938)),
                start = Offset(center.x - radius, center.y - radius),
                end = Offset(center.x + radius, center.y + radius)
            ),
            radius = radius,
            center = center
        )
        drawCircle(
            brush = Brush.sweepGradient(
                colors = listOf(
                    accentColor,
                    Color(0xFFFFB26B),
                    secondaryColor.copy(alpha = 0.45f),
                    accentColor
                ),
                center = center
            ),
            radius = radius,
            center = center,
            style = Stroke(width = 2.4.dp.toPx())
        )
    }
}

@Composable
fun OrangeWaveChart(
    points: List<Float>,
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    val safePoints = if (points.size >= 2) points else listOf(0.45f, 0.6f, 0.4f, 0.72f, 0.55f, 0.85f)
    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        val stepX = w / (safePoints.size - 1)
        val linePath = Path()
        val fillPath = Path()

        val coords = safePoints.mapIndexed { idx, v ->
            val clamped = v.coerceIn(0.08f, 0.95f)
            Offset(idx * stepX, h * (1f - clamped))
        }

        linePath.moveTo(coords.first().x, coords.first().y)
        fillPath.moveTo(0f, h)
        fillPath.lineTo(coords.first().x, coords.first().y)

        for (i in 0 until coords.lastIndex) {
            val p0 = coords[i]
            val p1 = coords[i + 1]
            val midX = (p0.x + p1.x) / 2f
            linePath.cubicTo(midX, p0.y, midX, p1.y, p1.x, p1.y)
            fillPath.cubicTo(midX, p0.y, midX, p1.y, p1.x, p1.y)
        }
        fillPath.lineTo(w, h)
        fillPath.close()

        drawPath(
            path = fillPath,
            brush = Brush.verticalGradient(
                listOf(accentColor.copy(alpha = 0.34f), Color.Transparent)
            )
        )
        drawPath(
            path = linePath,
            brush = Brush.horizontalGradient(
                listOf(accentColor.copy(alpha = 0.6f), accentColor, Color(0xFFFFB26B))
            ),
            style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round)
        )
        val highlight = coords[coords.size / 2]
        drawCircle(color = accentColor.copy(alpha = 0.35f), radius = 7.dp.toPx(), center = highlight)
        drawCircle(color = Color.White, radius = 3.5.dp.toPx(), center = highlight)
    }
}

@Composable
fun AnimatedOrangeWaveHeader(
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    CelestialOrbCanvas(accentColor = accentColor, modifier = modifier)
}

@Composable
fun SwipeToConfirmSlider(
    label: String,
    confirmedLabel: String = "Confirmed",
    onConfirmed: () -> Unit,
    modifier: Modifier = Modifier
) {
    val p = DayosThemeColors.palette
    val density = LocalDensity.current
    var dragPx by remember { mutableStateOf(0f) }
    var confirmed by remember { mutableStateOf(false) }

    val trackColor by animateColorAsState(
        targetValue = if (confirmed) p.success else p.surface,
        animationSpec = tween(220),
        label = "swipe_track"
    )

    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .height(50.dp)
            .clip(RoundedCornerShape(25.dp))
            .background(trackColor)
            .border(1.dp, if (confirmed) p.success else p.borderDefault, RoundedCornerShape(25.dp))
            .padding(4.dp),
        contentAlignment = Alignment.CenterStart
    ) {
        val maxDragPx = with(density) { (maxWidth - 50.dp).toPx() }.coerceAtLeast(1f)
        val animatedOffset by animateFloatAsState(
            targetValue = if (confirmed) maxDragPx else dragPx,
            animationSpec = tween(180),
            label = "swipe_thumb"
        )

        Text(
            text = if (confirmed) confirmedLabel else label,
            color = if (confirmed) Color.White else p.textSecondary,
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier.align(Alignment.Center)
        )

        Box(
            modifier = Modifier
                .offset { IntOffset(animatedOffset.roundToInt(), 0) }
                .size(42.dp)
                .clip(CircleShape)
                .background(if (confirmed) Color.White else p.accentPrimary)
                .pointerInput(confirmed, maxDragPx) {
                    if (confirmed) return@pointerInput
                    detectHorizontalDragGestures(
                        onDragEnd = {
                            if (dragPx >= maxDragPx * 0.72f) {
                                confirmed = true
                                onConfirmed()
                            } else {
                                dragPx = 0f
                            }
                        },
                        onDragCancel = { dragPx = 0f },
                        onHorizontalDrag = { _, dragAmount ->
                            dragPx = (dragPx + dragAmount).coerceIn(0f, maxDragPx)
                        }
                    )
                },
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (confirmed) Icons.Default.Check else Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = null,
                tint = if (confirmed) p.success else Color.White,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

@Composable
fun EmptyStateCard(
    icon: ImageVector,
    title: String,
    subtitle: String,
    actionLabel: String,
    onAction: () -> Unit,
    modifier: Modifier = Modifier
) {
    val p = DayosThemeColors.palette
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(p.card)
            .border(1.dp, p.borderSubtle, RoundedCornerShape(20.dp))
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(52.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(p.accentPrimary.copy(alpha = 0.14f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = null, tint = p.accentPrimary, modifier = Modifier.size(26.dp))
        }
        Spacer(modifier = Modifier.height(14.dp))
        Text(title, color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
        Spacer(modifier = Modifier.height(6.dp))
        Text(subtitle, color = p.textSecondary, fontSize = 13.sp, textAlign = TextAlign.Center, lineHeight = 19.sp)
        Spacer(modifier = Modifier.height(16.dp))
        Button(
            onClick = onAction,
            shape = RoundedCornerShape(12.dp),
            colors = ButtonDefaults.buttonColors(containerColor = p.accentPrimary, contentColor = Color.White)
        ) {
            Text(actionLabel, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
        }
    }
}
