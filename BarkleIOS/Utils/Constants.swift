import Foundation
import SwiftUI

// MARK: - App Configuration
enum AppConfig {
    static let appName = "Barkle"
    static let appVersion = "1.0.0"
    static let bundleId = "app.lovable.barkle"
    
    // Supabase Configuration
    static let supabaseURL = "https://seybyyyasszmvwzrrjsv.supabase.co"
    static let supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNleWJ5eXlhc3N6bXZ3enJyanN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMTE4MjgsImV4cCI6MjA3MjU4NzgyOH0.VJgP5Tf392NKg9oJsvBOK5ZH_U_wlsWo2WVnexpC7OU"
    
    // Feature Flags
    static let enablePushNotifications = true
    static let enableLocationServices = true
    static let enableInAppPurchases = true
    
    // API Limits
    static let maxPhotosPerDog = 6
    static let maxDogsPerUser = 5
    static let discoveryPageSize = 20
    static let messagesPageSize = 50
}

// MARK: - Color Palette
extension Color {
    static let barkleOrange = Color(red: 1.0, green: 0.6, blue: 0.0)
    static let barklePink = Color(red: 1.0, green: 0.4, blue: 0.6)
    static let barkleGreen = Color(red: 0.2, green: 0.8, blue: 0.4)
    static let barkleBlue = Color(red: 0.0, green: 0.5, blue: 1.0)
    
    static let cardBackground = Color(.systemBackground)
    static let appBackground = Color(.systemGroupedBackground)
}

// MARK: - Typography
extension Font {
    static let barkleTitle = Font.system(size: 34, weight: .bold, design: .rounded)
    static let barkleHeadline = Font.system(size: 22, weight: .semibold, design: .rounded)
    static let barkleBody = Font.system(size: 16, weight: .regular, design: .default)
    static let barkleCaption = Font.system(size: 12, weight: .regular, design: .default)
}

// MARK: - Spacing
enum Spacing {
    static let xxs: CGFloat = 4
    static let xs: CGFloat = 8
    static let sm: CGFloat = 12
    static let md: CGFloat = 16
    static let lg: CGFloat = 24
    static let xl: CGFloat = 32
    static let xxl: CGFloat = 48
}

// MARK: - Corner Radius
enum CornerRadius {
    static let small: CGFloat = 8
    static let medium: CGFloat = 12
    static let large: CGFloat = 16
    static let xlarge: CGFloat = 24
    static let round: CGFloat = 1000
}

// MARK: - Animation
enum AnimationDuration {
    static let fast: Double = 0.2
    static let normal: Double = 0.3
    static let slow: Double = 0.5
}

// MARK: - User Defaults Keys
enum UserDefaultsKeys {
    static let hasCompletedOnboarding = "hasCompletedOnboarding"
    static let selectedDogId = "selectedDogId"
    static let discoveryFilters = "discoveryFilters"
    static let notificationsEnabled = "notificationsEnabled"
    static let lastLocationUpdate = "lastLocationUpdate"
}

// MARK: - Notification Names
extension Notification.Name {
    static let didReceiveMatch = Notification.Name("didReceiveMatch")
    static let didReceiveMessage = Notification.Name("didReceiveMessage")
    static let didUpdateLocation = Notification.Name("didUpdateLocation")
    static let didPurchasePremium = Notification.Name("didPurchasePremium")
}

// MARK: - Error Messages
enum ErrorMessages {
    static let networkError = "Network error. Please check your connection."
    static let unknownError = "An unexpected error occurred. Please try again."
    static let authenticationFailed = "Authentication failed. Please sign in again."
    static let uploadFailed = "Failed to upload photo. Please try again."
    static let permissionDenied = "Permission denied. Please enable in Settings."
}

// MARK: - Success Messages
enum SuccessMessages {
    static let profileUpdated = "Profile updated successfully!"
    static let photoUploaded = "Photo uploaded successfully!"
    static let matchCreated = "It's a match! 🎉"
    static let messageSent = "Message sent!"
    static let playdateScheduled = "Playdate scheduled!"
}
