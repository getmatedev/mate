use std::{fmt, ops::Range};
use tree_sitter::Node;

// Preserve the public Rust error constructor, fields and human-readable display.
#[derive(Debug, Clone)]
pub struct Diagnostic {
    pub message: String,
    pub line: usize,
    pub column: usize,
}

impl Diagnostic {
    pub fn at(node: Node, message: impl Into<String>) -> Self {
        let position = node.start_position();
        Self { message: message.into(), line: position.row + 1, column: position.column + 1 }
    }
}

impl fmt::Display for Diagnostic {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Mate {}:{}: {}", self.line, self.column, self.message)
    }
}
impl std::error::Error for Diagnostic {}

#[derive(Clone, Copy, Debug)]
pub enum DiagnosticCode {
    SyntaxInvalid, BindingReserved, PropsRepeated, PropsPlacement, PropsIntrinsic,
    PropsShape, PropsPattern, PropsEmpty, PropName, PropDuplicate, PropConflict,
    PropDefaultDependency, PropReadonly, ImportShape, ImportName, ImportDuplicate,
    SnippetDeclaration, SnippetName, SnippetParameter, SnippetParameterDuplicate,
    SnippetConflict, SnippetReadonly, SnippetParameterReadonly, LoopBinding,
    RenderArguments, RenderTarget, RenderUnknown, RenderNotSnippet, RenderArity,
    SnippetCall, InputReserved, ChildrenConflict, ShadowMode,
    SourceNul, InputFile, InputRequest, IoRead,
    ProjectRoot, ProjectRead, ProjectPath, ProjectExclude, ProjectEmpty,
}

impl DiagnosticCode {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::SyntaxInvalid => "MATE_SYNTAX_INVALID",
            Self::BindingReserved => "MATE_BINDING_RESERVED",
            Self::PropsRepeated => "MATE_PROPS_REPEATED",
            Self::PropsPlacement => "MATE_PROPS_PLACEMENT",
            Self::PropsIntrinsic => "MATE_PROPS_INTRINSIC",
            Self::PropsShape => "MATE_PROPS_SHAPE",
            Self::PropsPattern => "MATE_PROPS_PATTERN",
            Self::PropsEmpty => "MATE_PROPS_EMPTY",
            Self::PropName => "MATE_PROP_NAME",
            Self::PropDuplicate => "MATE_PROP_DUPLICATE",
            Self::PropConflict => "MATE_PROP_CONFLICT",
            Self::PropDefaultDependency => "MATE_PROP_DEFAULT_DEPENDENCY",
            Self::PropReadonly => "MATE_PROP_READONLY",
            Self::ImportShape => "MATE_IMPORT_SHAPE",
            Self::ImportName => "MATE_IMPORT_NAME",
            Self::ImportDuplicate => "MATE_IMPORT_DUPLICATE",
            Self::SnippetDeclaration => "MATE_SNIPPET_DECLARATION",
            Self::SnippetName => "MATE_SNIPPET_NAME",
            Self::SnippetParameter => "MATE_SNIPPET_PARAMETER",
            Self::SnippetParameterDuplicate => "MATE_SNIPPET_PARAMETER_DUPLICATE",
            Self::SnippetConflict => "MATE_SNIPPET_CONFLICT",
            Self::SnippetReadonly => "MATE_SNIPPET_READONLY",
            Self::SnippetParameterReadonly => "MATE_SNIPPET_PARAMETER_READONLY",
            Self::LoopBinding => "MATE_LOOP_BINDING",
            Self::RenderArguments => "MATE_RENDER_ARGUMENTS",
            Self::RenderTarget => "MATE_RENDER_TARGET",
            Self::RenderUnknown => "MATE_RENDER_UNKNOWN",
            Self::RenderNotSnippet => "MATE_RENDER_NOT_SNIPPET",
            Self::RenderArity => "MATE_RENDER_ARITY",
            Self::SnippetCall => "MATE_SNIPPET_CALL",
            Self::InputReserved => "MATE_INPUT_RESERVED",
            Self::ChildrenConflict => "MATE_CHILDREN_CONFLICT",
            Self::ShadowMode => "MATE_SHADOW_MODE",
            Self::SourceNul => "MATE_SOURCE_NUL",
            Self::InputFile => "MATE_INPUT_FILE",
            Self::InputRequest => "MATE_INPUT_REQUEST",
            Self::IoRead => "MATE_IO_READ",
            Self::ProjectRoot => "MATE_PROJECT_ROOT",
            Self::ProjectRead => "MATE_PROJECT_READ",
            Self::ProjectPath => "MATE_PROJECT_PATH",
            Self::ProjectExclude => "MATE_PROJECT_EXCLUDE",
            Self::ProjectEmpty => "MATE_PROJECT_EMPTY",
        }
    }
}

#[derive(Debug, Clone)]
pub enum RepairContext {
    ReadonlyProp { name: String },
    RenderArity { name: String, parameters: Vec<String>, actual_count: usize, declaration: Range<usize> },
    ShadowMode { actual: String },
}

#[derive(Debug, Clone)]
pub struct ValidationDiagnostic {
    pub legacy: Diagnostic,
    pub code: DiagnosticCode,
    pub span: Range<usize>,
    pub repair: Option<RepairContext>,
}

impl ValidationDiagnostic {
    pub fn at(node: Node, code: DiagnosticCode, message: impl Into<String>) -> Self {
        Self { legacy: Diagnostic::at(node, message), code, span: node.byte_range(), repair: None }
    }

    pub fn with_repair(mut self, context: RepairContext) -> Self {
        self.repair = Some(context);
        self
    }
}

impl From<ValidationDiagnostic> for Diagnostic {
    fn from(value: ValidationDiagnostic) -> Self { value.legacy }
}

impl fmt::Display for ValidationDiagnostic {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result { self.legacy.fmt(f) }
}
impl std::error::Error for ValidationDiagnostic {}
