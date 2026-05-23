mod compiler;
mod strategies;
mod traits;
use strategies::lit_strategy::transform::transform;

#[cfg(target_arch = "wasm32")]
mod wasm;

#[cfg(target_arch = "wasm32")]
pub use wasm::*;

pub fn compile_mate(source: &str, name: &str) -> String {
    transform(source, name)
}
