import Foundation
import SwiftUI

@MainActor
class DiscoveryViewModel: ObservableObject {
    @Published var dogs: [Dog] = []
    @Published var currentIndex = 0
    @Published var isLoading = false
    @Published var error: String?
    @Published var showMatchModal = false
    @Published var newMatch: Match?
    @Published var hasMoreDogs = true
    
    private let dogService = DogService.shared
    private var currentUserDogId: UUID?
    
    // MARK: - Load Dogs
    func loadDogs(userDogId: UUID) async {
        isLoading = true
        error = nil
        currentUserDogId = userDogId
        defer { isLoading = false }
        
        do {
            let fetchedDogs = try await dogService.fetchDiscoveryDogs(limit: 20)
            dogs = fetchedDogs
            hasMoreDogs = fetchedDogs.count == 20
        } catch {
            self.error = "Failed to load dogs: \(error.localizedDescription)"
        }
    }
    
    // MARK: - Load More Dogs
    func loadMoreDogs() async {
        guard hasMoreDogs, !isLoading else { return }
        
        isLoading = true
        defer { isLoading = false }
        
        do {
            let offset = dogs.count
            let fetchedDogs = try await dogService.fetchDiscoveryDogs(limit: 20, offset: offset)
            dogs.append(contentsOf: fetchedDogs)
            hasMoreDogs = fetchedDogs.count == 20
        } catch {
            print("Failed to load more dogs: \(error)")
        }
    }
    
    // MARK: - Swipe Actions
    func swipeLeft(on dog: Dog) async {
        await recordSwipe(on: dog, action: .dislike)
        moveToNextDog()
    }
    
    func swipeRight(on dog: Dog) async {
        await recordSwipe(on: dog, action: .like)
        moveToNextDog()
    }
    
    func swipeUp(on dog: Dog) async {
        await recordSwipe(on: dog, action: .superlike)
        moveToNextDog()
    }
    
    // MARK: - Record Swipe
    private func recordSwipe(on dog: Dog, action: DogService.SwipeAction) async {
        guard let userDogId = currentUserDogId else { return }
        
        do {
            let match = try await dogService.recordSwipe(
                userDogId: userDogId,
                targetDogId: dog.id,
                action: action
            )
            
            if let match = match {
                newMatch = match
                showMatchModal = true
            }
        } catch {
            print("Failed to record swipe: \(error)")
        }
    }
    
    // MARK: - Navigation
    private func moveToNextDog() {
        currentIndex += 1
        
        // Load more dogs when approaching the end
        if currentIndex >= dogs.count - 3 {
            Task {
                await loadMoreDogs()
            }
        }
    }
    
    func undoLastSwipe() {
        // This would require premium feature
        if currentIndex > 0 {
            currentIndex -= 1
        }
    }
    
    // MARK: - Current Dog
    var currentDog: Dog? {
        guard currentIndex < dogs.count else { return nil }
        return dogs[currentIndex]
    }
    
    var remainingDogs: [Dog] {
        guard currentIndex < dogs.count else { return [] }
        return Array(dogs[currentIndex...])
    }
}
