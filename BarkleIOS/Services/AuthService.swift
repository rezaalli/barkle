import Foundation
import Supabase

enum AuthError: LocalizedError {
    case invalidCredentials
    case userNotFound
    case emailAlreadyInUse
    case weakPassword
    case networkError
    case unknown(String)
    
    var errorDescription: String? {
        switch self {
        case .invalidCredentials:
            return "Invalid email or password"
        case .userNotFound:
            return "No account found with this email"
        case .emailAlreadyInUse:
            return "This email is already registered"
        case .weakPassword:
            return "Password must be at least 8 characters"
        case .networkError:
            return "Network error. Please check your connection"
        case .unknown(let message):
            return message
        }
    }
}

class AuthService {
    static let shared = AuthService()
    private let supabase = SupabaseService.shared
    
    private init() {}
    
    // MARK: - Sign Up
    func signUp(email: String, password: String, fullName: String?) async throws -> Session {
        do {
            let response = try await supabase.auth.signUp(
                email: email,
                password: password,
                data: fullName != nil ? ["full_name": .string(fullName!)] : nil
            )
            
            guard let session = response.session else {
                throw AuthError.unknown("Failed to create session")
            }
            
            return session
        } catch {
            throw mapAuthError(error)
        }
    }
    
    // MARK: - Sign In
    func signIn(email: String, password: String) async throws -> Session {
        do {
            let session = try await supabase.auth.signIn(
                email: email,
                password: password
            )
            return session
        } catch {
            throw mapAuthError(error)
        }
    }
    
    // MARK: - Sign Out
    func signOut() async throws {
        try await supabase.auth.signOut()
    }
    
    // MARK: - Get Current Session
    func getCurrentSession() async throws -> Session? {
        try await supabase.auth.session
    }
    
    // MARK: - Get Current User
    func getCurrentUser() async throws -> AuthUser? {
        let session = try await getCurrentSession()
        return session?.user
    }
    
    // MARK: - Reset Password
    func resetPassword(email: String) async throws {
        try await supabase.auth.resetPasswordForEmail(email)
    }
    
    // MARK: - Update Password
    func updatePassword(newPassword: String) async throws {
        try await supabase.auth.update(user: UserAttributes(password: newPassword))
    }
    
    // MARK: - Update Email
    func updateEmail(newEmail: String) async throws {
        try await supabase.auth.update(user: UserAttributes(email: newEmail))
    }
    
    // MARK: - Error Mapping
    private func mapAuthError(_ error: Error) -> AuthError {
        // Map Supabase errors to custom AuthError
        let errorMessage = error.localizedDescription.lowercased()
        
        if errorMessage.contains("invalid login credentials") {
            return .invalidCredentials
        } else if errorMessage.contains("user not found") {
            return .userNotFound
        } else if errorMessage.contains("email already") {
            return .emailAlreadyInUse
        } else if errorMessage.contains("password") && errorMessage.contains("weak") {
            return .weakPassword
        } else if errorMessage.contains("network") {
            return .networkError
        } else {
            return .unknown(error.localizedDescription)
        }
    }
}
