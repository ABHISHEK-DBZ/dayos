package com.dayos.app.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dayos.app.theme.DayosThemeColors
import com.dayos.app.ui.components.AnimatedThemeSwitch
import com.dayos.app.ui.components.CelestialOrbCanvas
import com.dayos.app.ui.components.DayosLogo
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.absoluteValue

@Composable
fun IntroScreen(
    isDarkMode: Boolean,
    onToggleTheme: () -> Unit,
    onGetStarted: () -> Unit,
    onSignIn: () -> Unit
) {
    val p = DayosThemeColors.palette
    var inOnboarding by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        delay(950L)
        inOnboarding = true
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bg)
    ) {
        AnimatedContent(
            targetState = inOnboarding,
            transitionSpec = {
                (fadeIn(tween(340, easing = FastOutSlowInEasing)) +
                    slideInVertically(tween(340, easing = FastOutSlowInEasing)) { it / 12 })
                    .togetherWith(fadeOut(tween(220)))
            },
            label = "splash_to_onboarding"
        ) { showPager ->
            if (!showPager) {
                SplashBrandStage(onEnter = { inOnboarding = true })
            } else {
                OnboardingCarouselStage(
                    isDarkMode = isDarkMode,
                    onToggleTheme = onToggleTheme,
                    onGetStarted = onGetStarted,
                    onSignIn = onSignIn
                )
            }
        }
    }
}

@Composable
private fun SplashBrandStage(onEnter: () -> Unit) {
    val p = DayosThemeColors.palette
    var dragY by remember { mutableStateOf(0f) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.linearGradient(
                    listOf(p.bg, p.accentPrimary.copy(alpha = 0.16f), p.accentSecondary.copy(alpha = 0.18f), p.bg)
                )
            )
            .pointerInput(Unit) {
                detectVerticalDragGestures(
                    onDragEnd = { if (dragY < -50f) onEnter(); dragY = 0f },
                    onVerticalDrag = { _, delta -> dragY = (dragY + delta).coerceIn(-160f, 0f) }
                )
            }
            .clickable { onEnter() },
        contentAlignment = Alignment.Center
    ) {
        CelestialOrbCanvas(
            accentColor = p.accentPrimary,
            secondaryColor = p.accentSecondary,
            modifier = Modifier.size(300.dp)
        )
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            DayosLogo(size = 84.dp)
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "DAYOS",
                color = p.textPrimary,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 3.sp
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "YOUR PERSONAL OPERATING SYSTEM",
                color = p.textMuted,
                fontSize = 10.sp,
                letterSpacing = 1.6.sp
            )
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun OnboardingCarouselStage(
    isDarkMode: Boolean,
    onToggleTheme: () -> Unit,
    onGetStarted: () -> Unit,
    onSignIn: () -> Unit
) {
    val p = DayosThemeColors.palette
    val pagerState = rememberPagerState(pageCount = { 3 })
    val scope = rememberCoroutineScope()

    val headlines = listOf(
        "All Your College,\nWork, Money & Life\nin One OS",
        "AI Executive with\n10 Specialist\nDaemons",
        "Real-Time Sync\nAcross Web &\nAndroid"
    )
    val captions = listOf(
        "Plan, track, automate and focus with the power of AI.",
        "Human-in-the-loop approvals with swipe confirmation.",
        "Calendar, Khata, Finance, Projects and College in sync."
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 24.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            AnimatedThemeSwitch(isDark = isDarkMode, onToggle = onToggleTheme)
            Text(
                text = "Skip",
                color = p.textSecondary,
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .clickable { onSignIn() }
                    .padding(horizontal = 10.dp, vertical = 6.dp)
            )
        }

        HorizontalPager(
            state = pagerState,
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        ) { page ->
            val pageOffset = ((pagerState.currentPage - page) + pagerState.currentPageOffsetFraction).absoluteValue
            val scale by animateFloatAsState(
                targetValue = 1f - (pageOffset * 0.05f).coerceIn(0f, 0.06f),
                label = "onboard_scale"
            )
            val alpha = 1f - (pageOffset * 0.45f).coerceIn(0f, 0.5f)

            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer {
                        scaleX = scale
                        scaleY = scale
                        this.alpha = alpha
                    },
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                // Stacked Translucent Glass D Cards matching Onboarding panel in design sheet
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(220.dp),
                    contentAlignment = Alignment.Center
                ) {
                    CelestialOrbCanvas(
                        accentColor = p.accentPrimary,
                        secondaryColor = p.accentSecondary,
                        modifier = Modifier.size(220.dp)
                    )
                    Box(
                        modifier = Modifier
                            .offset(x = (-32).dp, y = 10.dp)
                            .graphicsLayer { rotationZ = -10f }
                            .size(96.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(p.card.copy(alpha = 0.72f))
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                    )
                    Box(
                        modifier = Modifier
                            .offset(x = 32.dp, y = 10.dp)
                            .graphicsLayer { rotationZ = 10f }
                            .size(96.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(p.card.copy(alpha = 0.72f))
                            .border(1.dp, p.borderSubtle, RoundedCornerShape(22.dp))
                    )
                    Box(
                        modifier = Modifier
                            .size(108.dp)
                            .clip(RoundedCornerShape(26.dp))
                            .background(p.card.copy(alpha = 0.92f))
                            .border(1.5.dp, p.accentPrimary.copy(alpha = 0.55f), RoundedCornerShape(26.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        DayosLogo(size = 64.dp)
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))

                Text(
                    text = headlines[page],
                    color = p.textPrimary,
                    fontSize = 27.sp,
                    lineHeight = 33.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = captions[page],
                    color = p.textSecondary,
                    fontSize = 13.sp,
                    lineHeight = 19.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(horizontal = 16.dp)
                )
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                repeat(3) { idx ->
                    val selected = pagerState.currentPage == idx
                    val width by animateDpAsState(
                        targetValue = if (selected) 22.dp else 6.dp,
                        animationSpec = tween(220, easing = FastOutSlowInEasing),
                        label = "onboard_dot"
                    )
                    Box(
                        modifier = Modifier
                            .padding(horizontal = 4.dp)
                            .height(6.dp)
                            .width(width)
                            .clip(CircleShape)
                            .background(if (selected) p.accentPrimary else p.borderDefault)
                            .clickable { scope.launch { pagerState.animateScrollToPage(idx) } }
                    )
                }
            }

            Button(
                onClick = {
                    if (pagerState.currentPage < 2) {
                        scope.launch { pagerState.animateScrollToPage(pagerState.currentPage + 1) }
                    } else {
                        onGetStarted()
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(26.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = p.accentPrimary,
                    contentColor = Color.White
                )
            ) {
                Text(
                    text = if (pagerState.currentPage < 2) "Continue" else "Get Started",
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )
                Spacer(modifier = Modifier.width(8.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(18.dp))
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onSignIn() }
                    .padding(vertical = 4.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.KeyboardArrowUp, contentDescription = null, tint = p.textMuted, modifier = Modifier.size(14.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Already have an account? Sign in", color = p.textSecondary, fontSize = 12.sp)
            }
        }
    }
}
