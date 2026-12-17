// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "kypros-national-passport-number-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsKyprosNationalPassportNumber", targets: ["PublicProjectsKyprosNationalPassportNumber"]),
    ],
    targets: [
        .target(name: "PublicProjectsKyprosNationalPassportNumber", path: "implementations/swift/Sources/PublicProjectsKyprosNationalPassportNumber"),
        .testTarget(name: "PublicProjectsKyprosNationalPassportNumberTests", dependencies: ["PublicProjectsKyprosNationalPassportNumber"], path: "implementations/swift/Tests/PublicProjectsKyprosNationalPassportNumberTests"),
    ]
)
