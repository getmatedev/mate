mod compiler;
mod strategies;
mod traits;
use strategies::lit_strategy::transform::transform;
pub use strategies::lit_strategy::model::Diagnostic;
pub use strategies::lit_strategy::analysis::{analyze_mate, Analysis};
pub use strategies::lit_strategy::manifest::{manifest_mate, ComponentManifest};
pub use strategies::lit_strategy::check::{check_mate, CheckResult};

#[cfg(target_arch = "wasm32")]
mod wasm;

#[cfg(target_arch = "wasm32")]
pub use wasm::*;

pub fn compile_mate(source: &str, name: &str) -> String {
    try_compile_mate(source, name).expect("Mate compilation failed")
}

pub fn try_compile_mate(source: &str, name: &str) -> Result<String, Diagnostic> {
    transform(source, name)
}
