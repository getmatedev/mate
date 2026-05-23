import XCTest
import SwiftTreeSitter
import TreeSitterMate

final class TreeSitterMateTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_mate())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Mate grammar")
    }
}
