use std::ffi::{CStr, CString};
use std::os::raw::c_char;

#[no_mangle]
pub extern "C" fn parse_component(source_code: *const c_char, component_name: *const c_char) -> *mut c_char {
    if source_code.is_null() || component_name.is_null() {
        return std::ptr::null_mut();
    }

    let source_code = unsafe { CStr::from_ptr(source_code).to_string_lossy().into_owned() };
    let component_name = unsafe { CStr::from_ptr(component_name).to_string_lossy().into_owned() };

    let result = match crate::try_compile_mate(&source_code, &component_name) {
        Ok(code) => code,
        Err(error) => format!("\u{001e}MATE_ERROR:{error}"),
    };

    let c_result = CString::new(result).unwrap();
    c_result.into_raw()
}

#[no_mangle]
pub extern "C" fn analyze_component(source_code: *const c_char) -> *mut c_char {
    if source_code.is_null() { return std::ptr::null_mut(); }
    let source = unsafe { CStr::from_ptr(source_code).to_string_lossy().into_owned() };
    let result = serde_json::to_string(&crate::analyze_mate(&source))
        .expect("source metadata contains serializable values");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn manifest_component(source_code: *const c_char, component_name: *const c_char, file: *const c_char) -> *mut c_char {
    if source_code.is_null() || component_name.is_null() {
        return std::ptr::null_mut();
    }
    let source = unsafe { CStr::from_ptr(source_code).to_string_lossy() };
    let name = unsafe { CStr::from_ptr(component_name).to_string_lossy() };
    let file = if file.is_null() { None } else { Some(unsafe { CStr::from_ptr(file).to_string_lossy() }) };
    let result = match crate::manifest_mate(&source, &name, file.as_deref()) {
        Ok(manifest) => serde_json::to_string(&manifest).expect("component metadata contains serializable values"),
        Err(error) => format!("\u{001e}MATE_ERROR:{error}"),
    };
    CString::new(result).expect("manifest JSON and diagnostics contain no NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn check_component(request: *const c_char) -> *mut c_char {
    if request.is_null() { return std::ptr::null_mut(); }
    let request = unsafe { CStr::from_ptr(request) }.to_str().unwrap_or("");
    let report = crate::strategies::lit_strategy::check::check_request_json(request);
    let result = serde_json::to_string(&report).expect("check reports contain serializable values");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn graph_component(request: *const c_char) -> *mut c_char {
    if request.is_null() { return std::ptr::null_mut(); }
    let request = unsafe { CStr::from_ptr(request) }.to_str().unwrap_or("");
    let report = crate::strategies::lit_strategy::graph::graph_request_json(request);
    let result = serde_json::to_string(&report).expect("graph reports contain serializable values");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn free_string(s: *mut c_char) {
    if s.is_null() {
        return;
    }
    unsafe {
        drop(CString::from_raw(s));
    }
}

#[no_mangle]
pub extern "C" fn repair_plan_component(request: *const c_char) -> *mut c_char {
    if request.is_null() { return std::ptr::null_mut(); }
    let request = unsafe { CStr::from_ptr(request) }.to_str().unwrap_or("");
    let report = crate::strategies::lit_strategy::repair::repair_request_json(request);
    let result = serde_json::to_string(&report).expect("repair plans contain serializable values");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn skills_catalog() -> *mut c_char {
    let result = serde_json::to_string(&crate::skill_catalog()).expect("guidance catalog is serializable");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}

#[no_mangle]
pub extern "C" fn skill_guide(request: *const c_char) -> *mut c_char {
    let id = if request.is_null() { None } else {
        unsafe { CStr::from_ptr(request) }.to_str().ok().and_then(|request| serde_json::from_str::<String>(request).ok())
    };
    let guide = id.as_deref().and_then(crate::skill_guide);
    let result = serde_json::to_string(&guide).expect("guidance is serializable");
    CString::new(result).expect("JSON escapes NUL characters").into_raw()
}
