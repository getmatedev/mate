//! Offline guidance compiled from this source revision's canonical documentation.
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
pub struct SkillSummary { pub id: String, pub title: String, pub description: String }

#[derive(Debug, Deserialize, Serialize)]
pub struct SkillSource { pub path: String, pub start: String, pub end: String }

#[derive(Debug, Deserialize, Serialize)]
pub struct Skill {
    pub id: String,
    pub title: String,
    pub description: String,
    pub sources: Vec<SkillSource>,
    pub content: String,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SkillCatalog {
    pub schema_version: u8,
    pub version: String,
    pub development: bool,
    pub skills: Vec<SkillSummary>,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SkillGuide {
    pub schema_version: u8,
    pub version: String,
    pub development: bool,
    pub skill: Skill,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Bundle { schema_version: u8, version: String, development: bool, skills: Vec<Skill> }

fn bundle() -> Bundle {
    serde_json::from_str(include_str!(concat!(env!("OUT_DIR"), "/mate-skills.json")))
        .expect("guidance is generated and validated at build time")
}

pub fn skill_catalog() -> SkillCatalog {
    let bundle = bundle();
    SkillCatalog { schema_version: bundle.schema_version, version: bundle.version, development: bundle.development,
        skills: bundle.skills.into_iter().map(|skill| SkillSummary { id: skill.id, title: skill.title, description: skill.description }).collect() }
}

pub fn skill_guide(id: &str) -> Option<SkillGuide> {
    let bundle = bundle();
    bundle.skills.into_iter().find(|skill| skill.id == id).map(|skill|
        SkillGuide { schema_version: bundle.schema_version, version: bundle.version, development: bundle.development, skill })
}
