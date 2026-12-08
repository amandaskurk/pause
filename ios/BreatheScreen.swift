//
//  BreatheScreen.swift
//  PAUSE
//
//  4-7-8 breathing exercise. Three full cycles, then auto-advances.
//  Orb expands on inhale, holds large, contracts on exhale.
//  Phase transitions trigger haptics and smooth text cross-fades.
//

import SwiftUI

// MARK: - Breath Phase

enum BreathPhase: CaseIterable {
    case inhale, hold, exhale, rest

    var label: String {
        switch self {
        case .inhale: "Breathe in"
        case .hold:   "Hold"
        case .exhale: "Let go"
        case .rest:   "..."
        }
    }

    var countLabel: String {
        switch self {
        case .inhale: "4 seconds"
        case .hold:   "7 seconds"
        case .exhale: "8 seconds"
        case .rest:   ""
        }
    }

    /// Duration in seconds
    var duration: Double {
        switch self {
        case .inhale: 4
        case .hold:   7
        case .exhale: 8
        case .rest:   1
        }
    }

    var next: BreathPhase {
        switch self {
        case .inhale: .hold
        case .hold:   .exhale
        case .exhale: .rest
        case .rest:   .inhale
        }
    }
}

// MARK: - Breathe Screen

struct BreatheScreen: View {
    var onContinue: () -> Void = {}
    var onSkip: () -> Void = {}

    private let totalCycles = 3

    @State private var phase: BreathPhase = .inhale
    @State private var cycle: Int = 1
    @State private var phaseTask: Task<Void, Never>? = nil
    @State private var contentVisible = false
    @State private var hapticFlash = false

    var body: some View {
        ZStack {
            Color.pauseBlack.ignoresSafeArea()

            // Haptic flash overlay
            if hapticFlash {
                Color.white.opacity(0.02)
                    .ignoresSafeArea()
            }

            VStack(spacing: 0) {
                Spacer()

                // Breathing orb
                BreathOrb(phase: phase)
                    .frame(width: 220, height: 220)
                    .opacity(contentVisible ? 1 : 0)
                    .animation(.pauseSlow.delay(0.1), value: contentVisible)

                Spacer().frame(height: Spacing.xxl + Spacing.md)

                // Phase label
                VStack(spacing: Spacing.xs) {
                    Text(phase.label)
                        .font(.pauseHeading)
                        .foregroundStyle(.pauseWhite)
                        .id("label-\(phase)")
                        .transition(.asymmetric(
                            insertion: .opacity.combined(with: .offset(y: 8)),
                            removal: .opacity.combined(with: .offset(y: -8))
                        ))

                    if !phase.countLabel.isEmpty {
                        Text(phase.countLabel)
                            .font(.pauseLabelSM)
                            .foregroundStyle(.pauseWhite.opacity(0.25))
                            .tracking(3)
                            .id("count-\(phase)")
                            .transition(.opacity)
                    }
                }
                .frame(height: 64)
                .animation(.pauseDefault, value: phase)
                .opacity(contentVisible ? 1 : 0)

                Spacer().frame(height: Spacing.xxl)

                // Cycle progress
                CycleIndicator(current: cycle, total: totalCycles)
                    .opacity(contentVisible ? 1 : 0)
                    .animation(.pauseDefault.delay(0.4), value: contentVisible)

                Spacer()

                // Skip
                Button("skip") {
                    cancelPhaseTask()
                    triggerLightHaptic()
                    onSkip()
                }
                .buttonStyle(PauseGhostButtonStyle())
                .padding(.bottom, Spacing.xxxl)
                .opacity(contentVisible ? 1 : 0)
                .animation(.pauseDefault.delay(0.6), value: contentVisible)
            }
        }
        .onAppear {
            withAnimation { contentVisible = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                startCycle()
            }
        }
        .onDisappear {
            cancelPhaseTask()
        }
    }

    // MARK: - Breath Engine

    private func startCycle() {
        cancelPhaseTask()
        phaseTask = Task {
            await runPhase(.inhale, cycleNumber: cycle)
        }
    }

    private func runPhase(_ current: BreathPhase, cycleNumber: Int) async {
        guard !Task.isCancelled else { return }

        // Not wrapped in withAnimation: that would override the orb's own 4s and 8s timing.
        await MainActor.run {
            phase = current
            flashHaptic()
            hapticForPhase(current)
        }

        // Wait for phase duration
        let ns = UInt64(current.duration * 1_000_000_000)
        try? await Task.sleep(nanoseconds: ns)
        guard !Task.isCancelled else { return }

        let nextPhase = current.next

        if nextPhase == .inhale {
            // Completed one full cycle
            await MainActor.run {
                if cycleNumber >= totalCycles {
                    // Short rest, then advance
                    phase = .rest
                }
            }
            if cycleNumber >= totalCycles {
                try? await Task.sleep(nanoseconds: 600_000_000)
                guard !Task.isCancelled else { return }
                await MainActor.run {
                    #if os(iOS)
                    triggerNotificationHaptic(.success)
                    #endif
                    onContinue()
                }
                return
            } else {
                // Heavy haptic between cycles
                await MainActor.run {
                    triggerHeavyHaptic()
                    cycle = cycleNumber + 1
                }
                await runPhase(.inhale, cycleNumber: cycleNumber + 1)
            }
        } else {
            await runPhase(nextPhase, cycleNumber: cycleNumber)
        }
    }

    private func cancelPhaseTask() {
        phaseTask?.cancel()
        phaseTask = nil
    }

    // MARK: - Haptics

    private func hapticForPhase(_ p: BreathPhase) {
        switch p {
        case .inhale: triggerLightHaptic()
        case .hold:   triggerMediumHaptic()
        case .exhale: triggerLightHaptic()
        case .rest:   break
        }
    }

    private func flashHaptic() {
        hapticFlash = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
            hapticFlash = false
        }
    }
}

// MARK: - Breath Orb

private struct BreathOrb: View {
    let phase: BreathPhase

    @State private var scale: CGFloat = 0.55
    @State private var ringOpacity: Double = 0.2

    var body: some View {
        ZStack {
            // Outer red ring
            Circle()
                .stroke(Color.pauseRed.opacity(0.25), lineWidth: 1.5)
                .frame(width: 200, height: 200)
                .scaleEffect(scale)

            // Inner red ring
            Circle()
                .stroke(Color.pauseRed.opacity(ringOpacity), lineWidth: 1.5)
                .frame(width: 155, height: 155)
                .scaleEffect(scale)

            // Centre red dot
            Circle()
                .fill(Color.pauseRed)
                .frame(width: 8, height: 8)
                .opacity(phase == .rest ? 0.3 : 0.85)
                .animation(.easeOut(duration: 0.4), value: phase)
        }
        .onAppear { animate(to: phase) }
        .onChange(of: phase) { _, newPhase in animate(to: newPhase) }
    }

    private func animate(to phase: BreathPhase) {
        switch phase {
        case .inhale:
            withAnimation(.easeInOut(duration: 4.0)) {
                scale = 1.0
                ringOpacity = 0.7
            }
        case .hold:
            withAnimation(.easeOut(duration: 0.5)) {
                scale = 1.0
                ringOpacity = 0.85
            }
        case .exhale:
            withAnimation(.easeInOut(duration: 8.0)) {
                scale = 0.55
                ringOpacity = 0.35
            }
        case .rest:
            withAnimation(.easeOut(duration: 0.6)) {
                scale = 0.55
                ringOpacity = 0.2
            }
        }
    }
}

// MARK: - Cycle Indicator

private struct CycleIndicator: View {
    let current: Int
    let total: Int

    var body: some View {
        HStack(spacing: Spacing.sm) {
            ForEach(1...total, id: \.self) { i in
                RoundedRectangle(cornerRadius: 2)
                    .frame(width: i <= current ? 32 : 24, height: 2)
                    .foregroundStyle(
                        i <= current
                            ? .pauseWhite.opacity(0.6)
                            : .pauseWhite.opacity(0.1)
                    )
                    .animation(.pauseDefault, value: current)
            }
        }
    }
}

// MARK: - Previews

#Preview("Breathe") {
    BreatheScreen()
}

#Preview("Orb States") {
    ZStack {
        Color.pauseBlack.ignoresSafeArea()
        HStack(spacing: 40) {
            VStack(spacing: 12) {
                BreathOrb(phase: .inhale).frame(width: 220, height: 220)
                Text("inhale").font(.pauseLabelSM).foregroundStyle(.pauseMuted)
            }
            VStack(spacing: 12) {
                BreathOrb(phase: .exhale).frame(width: 220, height: 220)
                Text("exhale").font(.pauseLabelSM).foregroundStyle(.pauseMuted)
            }
        }
    }
}
