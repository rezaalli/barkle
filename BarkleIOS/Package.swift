// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "BarkleIOS",
    platforms: [
        .iOS(.v16)
    ],
    products: [
        .library(
            name: "BarkleIOS",
            targets: ["BarkleIOS"]
        )
    ],
    dependencies: [
        // Supabase Swift SDK for backend integration
        .package(url: "https://github.com/supabase-community/supabase-swift", from: "2.5.0"),
        
        // Kingfisher for image downloading and caching
        .package(url: "https://github.com/onevcat/Kingfisher", from: "7.10.0"),
    ],
    targets: [
        .target(
            name: "BarkleIOS",
            dependencies: [
                .product(name: "Supabase", package: "supabase-swift"),
                .product(name: "Kingfisher", package: "Kingfisher"),
            ]
        ),
        .testTarget(
            name: "BarkleIOSTests",
            dependencies: ["BarkleIOS"]
        )
    ]
)
