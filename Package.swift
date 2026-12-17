// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "sri-lanka-national-identity-card-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsSriLankaNationalIdentityCard", targets: ["PublicProjectsSriLankaNationalIdentityCard"]),
    ],
    targets: [
        .target(name: "PublicProjectsSriLankaNationalIdentityCard", path: "implementations/swift/Sources/PublicProjectsSriLankaNationalIdentityCard"),
        .testTarget(name: "PublicProjectsSriLankaNationalIdentityCardTests", dependencies: ["PublicProjectsSriLankaNationalIdentityCard"], path: "implementations/swift/Tests/PublicProjectsSriLankaNationalIdentityCardTests"),
    ]
)
