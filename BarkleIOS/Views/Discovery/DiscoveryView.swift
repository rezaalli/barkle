import SwiftUI

struct DiscoveryView: View {
    @EnvironmentObject var discoveryViewModel: DiscoveryViewModel
    @EnvironmentObject var authViewModel: AuthViewModel
    @State private var showFilters = false
    
    var body: some View {
        NavigationStack {
            ZStack {
                Color(.systemBackground)
                    .ignoresSafeArea()
                
                if discoveryViewModel.isLoading && discoveryViewModel.dogs.isEmpty {
                    ProgressView("Finding your next playmate...")
                } else if let error = discoveryViewModel.error {
                    ErrorView(message: error) {
                        Task {
                            if let userDog = authViewModel.user?.dogs.first {
                                await discoveryViewModel.loadDogs(userDogId: userDog.id)
                            }
                        }
                    }
                } else if discoveryViewModel.remainingDogs.isEmpty {
                    EmptyDiscoveryView()
                } else {
                    cardStackView
                }
            }
            .navigationTitle("Discover")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showFilters = true
                    } label: {
                        Image(systemName: "slider.horizontal.3")
                            .foregroundColor(.orange)
                    }
                }
            }
            .sheet(isPresented: $showFilters) {
                FiltersView()
            }
            .sheet(isPresented: $discoveryViewModel.showMatchModal) {
                if let match = discoveryViewModel.newMatch {
                    MatchModalView(match: match)
                }
            }
            .task {
                if discoveryViewModel.dogs.isEmpty,
                   let userDog = authViewModel.user?.dogs.first {
                    await discoveryViewModel.loadDogs(userDogId: userDog.id)
                }
            }
        }
    }
    
    private var cardStackView: some View {
        ZStack {
            ForEach(Array(discoveryViewModel.remainingDogs.prefix(3).enumerated()), id: \.element.id) { index, dog in
                DogCardView(dog: dog)
                    .zIndex(Double(discoveryViewModel.remainingDogs.count - index))
                    .offset(x: 0, y: CGFloat(index * 8))
                    .scaleEffect(1.0 - CGFloat(index) * 0.05)
                    .opacity(1.0 - Double(index) * 0.2)
                    .allowsHitTesting(index == 0)
            }
            
            // Action Buttons
            VStack {
                Spacer()
                actionButtons
                    .padding(.bottom, 40)
            }
        }
    }
    
    private var actionButtons: some View {
        HStack(spacing: 24) {
            // Dislike Button
            Button {
                if let dog = discoveryViewModel.currentDog {
                    Task {
                        await discoveryViewModel.swipeLeft(on: dog)
                    }
                }
            } label: {
                Image(systemName: "xmark")
                    .font(.title2)
                    .fontWeight(.semibold)
                    .foregroundColor(.red)
                    .frame(width: 60, height: 60)
                    .background(Color.white)
                    .clipShape(Circle())
                    .shadow(radius: 4)
            }
            
            // Super Like Button
            Button {
                if let dog = discoveryViewModel.currentDog {
                    Task {
                        await discoveryViewModel.swipeUp(on: dog)
                    }
                }
            } label: {
                Image(systemName: "star.fill")
                    .font(.title2)
                    .fontWeight(.semibold)
                    .foregroundColor(.blue)
                    .frame(width: 60, height: 60)
                    .background(Color.white)
                    .clipShape(Circle())
                    .shadow(radius: 4)
            }
            
            // Like Button
            Button {
                if let dog = discoveryViewModel.currentDog {
                    Task {
                        await discoveryViewModel.swipeRight(on: dog)
                    }
                }
            } label: {
                Image(systemName: "heart.fill")
                    .font(.title2)
                    .fontWeight(.semibold)
                    .foregroundColor(.green)
                    .frame(width: 60, height: 60)
                    .background(Color.white)
                    .clipShape(Circle())
                    .shadow(radius: 4)
            }
        }
    }
}

struct DogCardView: View {
    let dog: Dog
    @State private var offset = CGSize.zero
    @State private var currentPhotoIndex = 0
    
    var body: some View {
        GeometryReader { geometry in
            ZStack(alignment: .topLeading) {
                // Photo
                if !dog.photos.isEmpty {
                    TabView(selection: $currentPhotoIndex) {
                        ForEach(0..<dog.photos.count, id: \.self) { index in
                            AsyncImage(url: URL(string: dog.photos[index])) { phase in
                                switch phase {
                                case .empty:
                                    ProgressView()
                                case .success(let image):
                                    image
                                        .resizable()
                                        .aspectRatio(contentMode: .fill)
                                case .failure:
                                    placeholderImage
                                @unknown default:
                                    placeholderImage
                                }
                            }
                            .tag(index)
                        }
                    }
                    .tabViewStyle(.page(indexDisplayMode: .always))
                } else {
                    placeholderImage
                }
                
                // Gradient Overlay
                LinearGradient(
                    gradient: Gradient(colors: [.clear, .black.opacity(0.7)]),
                    startPoint: .center,
                    endPoint: .bottom
                )
                
                // Dog Info
                VStack(alignment: .leading, spacing: 8) {
                    Spacer()
                    
                    HStack(alignment: .bottom) {
                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(dog.name)
                                    .font(.system(size: 32, weight: .bold))
                                    .foregroundColor(.white)
                                
                                Text(dog.displayAge)
                                    .font(.title2)
                                    .foregroundColor(.white.opacity(0.9))
                                
                                if dog.isVerified {
                                    Image(systemName: "checkmark.seal.fill")
                                        .foregroundColor(.blue)
                                }
                            }
                            
                            Text(dog.breed)
                                .font(.title3)
                                .foregroundColor(.white.opacity(0.9))
                            
                            HStack(spacing: 12) {
                                Label(dog.size.displayName, systemImage: "pawprint.fill")
                                Label(dog.energyLevel.displayName, systemImage: "bolt.fill")
                            }
                            .font(.caption)
                            .foregroundColor(.white.opacity(0.8))
                            
                            if let distance = dog.distance {
                                HStack {
                                    Image(systemName: "location.fill")
                                    Text(dog.displayDistance)
                                }
                                .font(.caption)
                                .foregroundColor(.white.opacity(0.8))
                            }
                            
                            Text(dog.bio)
                                .font(.body)
                                .foregroundColor(.white)
                                .lineLimit(3)
                                .padding(.top, 8)
                        }
                        
                        Spacer()
                        
                        // Info Button
                        Button {
                            // Show full profile
                        } label: {
                            Image(systemName: "info.circle.fill")
                                .font(.title)
                                .foregroundColor(.white)
                        }
                    }
                    .padding(24)
                }
                
                // Swipe Indicators
                if offset.width > 20 {
                    Text("LIKE")
                        .font(.system(size: 48, weight: .bold))
                        .foregroundColor(.green)
                        .rotationEffect(.degrees(-15))
                        .padding(24)
                        .opacity(Double(offset.width / 100))
                } else if offset.width < -20 {
                    HStack {
                        Spacer()
                        Text("NOPE")
                            .font(.system(size: 48, weight: .bold))
                            .foregroundColor(.red)
                            .rotationEffect(.degrees(15))
                            .padding(24)
                            .opacity(Double(-offset.width / 100))
                    }
                }
            }
            .frame(width: geometry.size.width * 0.9, height: geometry.size.height * 0.7)
            .background(Color.white)
            .cornerRadius(20)
            .shadow(radius: 8)
            .offset(offset)
            .rotationEffect(.degrees(Double(offset.width / 20)))
            .gesture(
                DragGesture()
                    .onChanged { gesture in
                        offset = gesture.translation
                    }
                    .onEnded { _ in
                        if abs(offset.width) > 100 {
                            // Swipe completed
                            if offset.width > 0 {
                                // Like
                            } else {
                                // Dislike
                            }
                        }
                        withAnimation {
                            offset = .zero
                        }
                    }
            )
        }
        .padding()
    }
    
    private var placeholderImage: some View {
        ZStack {
            Color.gray.opacity(0.3)
            Image(systemName: "photo")
                .font(.system(size: 80))
                .foregroundColor(.gray)
        }
    }
}

struct EmptyDiscoveryView: View {
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "pawprint.circle")
                .font(.system(size: 80))
                .foregroundColor(.orange.opacity(0.5))
            
            Text("No More Dogs Nearby")
                .font(.title2)
                .fontWeight(.bold)
            
            Text("Check back later for more pups!")
                .font(.body)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
        }
        .padding()
    }
}

struct ErrorView: View {
    let message: String
    let retry: () -> Void
    
    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "exclamationmark.triangle")
                .font(.system(size: 60))
                .foregroundColor(.orange)
            
            Text("Oops!")
                .font(.title2)
                .fontWeight(.bold)
            
            Text(message)
                .font(.body)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal)
            
            Button("Try Again") {
                retry()
            }
            .buttonStyle(.bordered)
            .tint(.orange)
        }
    }
}

struct FiltersView: View {
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        NavigationStack {
            Form {
                Section("Distance") {
                    Text("Filters coming soon...")
                }
            }
            .navigationTitle("Filters")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") {
                        dismiss()
                    }
                }
            }
        }
    }
}

struct MatchModalView: View {
    let match: Match
    @Environment(\.dismiss) var dismiss
    
    var body: some View {
        ZStack {
            Color.black.opacity(0.4)
                .ignoresSafeArea()
            
            VStack(spacing: 30) {
                Text("It's a Match! 🎉")
                    .font(.system(size: 36, weight: .bold))
                    .foregroundColor(.white)
                
                if let dog = match.matchedDog {
                    Text("You and \(dog.name) liked each other!")
                        .font(.title3)
                        .foregroundColor(.white)
                        .multilineTextAlignment(.center)
                }
                
                HStack(spacing: 40) {
                    Button("Keep Swiping") {
                        dismiss()
                    }
                    .buttonStyle(.bordered)
                    .tint(.white)
                    
                    Button("Send Message") {
                        // Navigate to chat
                        dismiss()
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.orange)
                }
            }
            .padding(40)
        }
    }
}

#Preview {
    DiscoveryView()
        .environmentObject(DiscoveryViewModel())
        .environmentObject(AuthViewModel())
}
