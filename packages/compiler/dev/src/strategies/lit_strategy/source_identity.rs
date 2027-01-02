use sha2::{Digest, Sha256};

// Exact UTF-8 source identity shared by strict graphs and invalid-source plans.
pub(super) fn source_hash(source: &str) -> String {
    format!("sha256:{:x}", Sha256::digest(source.as_bytes()))
}
