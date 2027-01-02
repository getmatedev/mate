mod compiler;
mod strategies;
mod traits;
use strategies::lit_strategy::transform::transform;
pub use strategies::lit_strategy::model::Diagnostic;
pub use strategies::lit_strategy::analysis::{analyze_mate, Analysis};
pub use strategies::lit_strategy::manifest::{manifest_mate, ComponentManifest};
pub use strategies::lit_strategy::check::{check_mate, CheckResult};
pub use strategies::lit_strategy::graph::{graph_mate, GraphResult};
pub use strategies::lit_strategy::repair::{repair_plan_mate, RepairPlanResult, RepairStatus, RepairSource, RepairPlan, RepairFacts, RepairAlternative};
mod skills;
pub use skills::{skill_catalog, skill_guide, Skill, SkillCatalog, SkillGuide, SkillSource, SkillSummary};

#[cfg(not(target_arch = "wasm32"))]
mod project;
#[cfg(not(target_arch = "wasm32"))]
pub use project::{check_project, ProjectCheckResult};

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
