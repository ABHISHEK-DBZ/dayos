package com.dayos.app.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

@Immutable
data class DayosPalette(
    val isDark: Boolean,
    val bg: Color,
    val surface: Color,
    val card: Color,
    val cardHover: Color,
    val borderSubtle: Color,
    val borderDefault: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val accentPrimary: Color,
    val accentSecondary: Color,
    val success: Color,
    val warning: Color,
    val danger: Color,
    val info: Color,
    val headerBg: Color,
    val headerText: Color,
    val tintBlue: Color,
    val tintMint: Color,
    val tintLavender: Color,
    val tintPeach: Color
)

val DarkDayosPalette = DayosPalette(
    isDark = true,
    bg = DayosObsidian,
    surface = DayosNavySurface,
    card = DayosNavyCard,
    cardHover = DayosNavyRaised,
    borderSubtle = Color(0x1EFFFFFF),
    borderDefault = Color(0xFF23263A),
    textPrimary = Color(0xFFF8FAFC),
    textSecondary = Color(0xFF9BA4BC),
    textMuted = Color(0xFF636C85),
    accentPrimary = DayosOrange,
    accentSecondary = DayosLavender,
    success = DayosEmerald,
    warning = DayosAmber,
    danger = DayosCoral,
    info = DayosCyan,
    headerBg = DayosObsidian,
    headerText = Color(0xFFF8FAFC),
    tintBlue = Color(0x1F38BDF8),
    tintMint = Color(0x1F10B981),
    tintLavender = Color(0x1FA78BFA),
    tintPeach = Color(0x22FF7A1A)
)

val LightDayosPalette = DayosPalette(
    isDark = false,
    bg = Color(0xFFF6F7FB),
    surface = Color(0xFFFFFFFF),
    card = Color(0xFFFFFFFF),
    cardHover = Color(0xFFF1F4F9),
    borderSubtle = Color(0x160B132B),
    borderDefault = Color(0xFFE2E8F0),
    textPrimary = Color(0xFF0B132B),
    textSecondary = Color(0xFF475569),
    textMuted = Color(0xFF64748B),
    accentPrimary = DayosOrangeLightMode,
    accentSecondary = Color(0xFF6D28D9),
    success = Color(0xFF059669),
    warning = Color(0xFFD97706),
    danger = Color(0xFFDC2626),
    info = Color(0xFF0284C7),
    headerBg = Color(0xFF0B132B),
    headerText = Color(0xFFF8FAFC),
    tintBlue = Color(0xFFEFF6FF),
    tintMint = Color(0xFFECFDF5),
    tintLavender = Color(0xFFF5F3FF),
    tintPeach = Color(0xFFFFF7ED)
)

val LocalDayosPalette = staticCompositionLocalOf { DarkDayosPalette }

object DayosThemeColors {
    val palette: DayosPalette
        @Composable get() = LocalDayosPalette.current
}

@Composable
fun DAYOSTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit
) {
    val target = if (darkTheme) DarkDayosPalette else LightDayosPalette
    val animSpec = tween<Color>(durationMillis = 260)

    val animatedPalette = DayosPalette(
        isDark = darkTheme,
        bg = animateColorAsState(target.bg, animSpec, label = "bg").value,
        surface = animateColorAsState(target.surface, animSpec, label = "surface").value,
        card = animateColorAsState(target.card, animSpec, label = "card").value,
        cardHover = animateColorAsState(target.cardHover, animSpec, label = "cardHover").value,
        borderSubtle = animateColorAsState(target.borderSubtle, animSpec, label = "borderSubtle").value,
        borderDefault = animateColorAsState(target.borderDefault, animSpec, label = "borderDefault").value,
        textPrimary = animateColorAsState(target.textPrimary, animSpec, label = "textPrimary").value,
        textSecondary = animateColorAsState(target.textSecondary, animSpec, label = "textSecondary").value,
        textMuted = animateColorAsState(target.textMuted, animSpec, label = "textMuted").value,
        accentPrimary = target.accentPrimary,
        accentSecondary = target.accentSecondary,
        success = target.success,
        warning = target.warning,
        danger = target.danger,
        info = target.info,
        headerBg = target.headerBg,
        headerText = target.headerText,
        tintBlue = animateColorAsState(target.tintBlue, animSpec, label = "tintBlue").value,
        tintMint = animateColorAsState(target.tintMint, animSpec, label = "tintMint").value,
        tintLavender = animateColorAsState(target.tintLavender, animSpec, label = "tintLavender").value,
        tintPeach = animateColorAsState(target.tintPeach, animSpec, label = "tintPeach").value
    )

    val materialScheme = if (darkTheme) {
        darkColorScheme(
            primary = animatedPalette.accentPrimary,
            secondary = animatedPalette.info,
            background = animatedPalette.bg,
            surface = animatedPalette.surface,
            onPrimary = Color.White,
            onBackground = animatedPalette.textPrimary,
            onSurface = animatedPalette.textPrimary
        )
    } else {
        lightColorScheme(
            primary = animatedPalette.accentPrimary,
            secondary = animatedPalette.info,
            background = animatedPalette.bg,
            surface = animatedPalette.surface,
            onPrimary = Color.White,
            onBackground = animatedPalette.textPrimary,
            onSurface = animatedPalette.textPrimary
        )
    }

    CompositionLocalProvider(LocalDayosPalette provides animatedPalette) {
        MaterialTheme(
            colorScheme = materialScheme,
            content = content
        )
    }
}
