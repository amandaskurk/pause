//
//  PAUSEScoreCalculator.swift
//  PAUSE
//
//  Daily score out of 1000.
//    100 off per hour of screen time, up to 700
//    2 off per pickup after the first 20
//    30 back per completed session, up to 200
//

import Foundation

struct PAUSEScoreCalculator {

    static let maxScore = 1000

    // MARK: - Score

    static func score(
        sessions: [PauseSession],
        screenTimeMinutes: Int = 0,
        pickupCount: Int = 0
    ) -> Int {
        var points = 1000

        // Screen time penalty: −100 per hour, max −700
        let screenPenalty = min(700, Int(Double(screenTimeMinutes) / 60.0 * 100))
        points -= screenPenalty

        // Pickup penalty: −2 per pickup over 20
        let excessPickups = max(0, pickupCount - 20)
        points -= excessPickups * 2

        // Session bonus: +30 per session today, max +200
        let todaySessions = sessions.filter { Calendar.current.isDateInToday($0.date) }.count
        points += min(200, todaySessions * 30)

        return max(0, min(1000, points))
    }

    // MARK: - Display helpers

    static func fraction(for score: Int) -> CGFloat {
        CGFloat(score) / CGFloat(maxScore)
    }

    static func label(for score: Int) -> String {
        switch score {
        case ..<200:  return "finding your footing"
        case ..<400:  return "building awareness"
        case ..<600:  return "consistent practice"
        case ..<750:  return "strong foundation"
        case ..<900:  return "deep practice"
        default:      return "master practitioner"
        }
    }

    // MARK: - Sub-metrics (used by PAUSEScoreView)

    static func currentStreak(sessions: [PauseSession]) -> Int {
        let cal = Calendar.current
        var streak = 0
        var check = cal.startOfDay(for: Date())
        while sessions.contains(where: { cal.isDate($0.date, inSameDayAs: check) }) {
            streak += 1
            guard let prev = cal.date(byAdding: .day, value: -1, to: check) else { break }
            check = prev
        }
        return streak
    }

    static func activeDays30(sessions: [PauseSession]) -> Int {
        let cal = Calendar.current
        let cutoff = cal.date(byAdding: .day, value: -30, to: Date()) ?? Date()
        let recent = sessions.filter { $0.date >= cutoff }
        return Set(recent.map { cal.startOfDay(for: $0.date) }).count
    }
}
