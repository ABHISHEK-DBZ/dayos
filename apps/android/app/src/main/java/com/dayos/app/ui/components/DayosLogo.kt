package com.dayos.app.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.dayos.app.R
import com.dayos.app.theme.DayosThemeColors

@Composable
fun DayosLogo(
    size: Dp = 40.dp,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(size * 0.26f))
            .background(Color.White)
            .padding(size * 0.14f),
        contentAlignment = Alignment.Center
    ) {
        Image(
            painter = painterResource(id = R.drawable.dayos_brand_icon),
            contentDescription = "DAYOS",
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize()
        )
    }
}

@Composable
fun AnimatedThemeSwitch(
    isDark: Boolean,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier
) {
    val p = DayosThemeColors.palette
    val thumbOffset by animateDpAsState(
        targetValue = if (isDark) 24.dp else 2.dp,
        animationSpec = tween(240, easing = FastOutSlowInEasing),
        label = "theme_thumb_offset"
    )
    val iconRotation by animateFloatAsState(
        targetValue = if (isDark) 0f else 180f,
        animationSpec = tween(300, easing = FastOutSlowInEasing),
        label = "theme_icon_rot"
    )
    val trackColor by animateColorAsState(
        targetValue = if (isDark) p.card else Color(0xFFE5E9F2),
        animationSpec = tween(240),
        label = "theme_track"
    )

    Box(
        modifier = modifier
            .width(52.dp)
            .height(28.dp)
            .clip(CircleShape)
            .background(trackColor)
            .border(1.dp, p.borderSubtle, CircleShape)
            .clickable { onToggle() },
        contentAlignment = Alignment.CenterStart
    ) {
        Box(
            modifier = Modifier
                .offset(x = thumbOffset)
                .size(24.dp)
                .clip(CircleShape)
                .background(p.textPrimary),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (isDark) Icons.Default.DarkMode else Icons.Default.LightMode,
                contentDescription = "Toggle theme",
                tint = p.bg,
                modifier = Modifier
                    .size(14.dp)
                    .graphicsLayer { rotationZ = iconRotation }
            )
        }
    }
}
