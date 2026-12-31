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
pub extern "C" fn free_string(s: *mut c_char) {
    if s.is_null() {
        return;
    }
    unsafe {
        drop(CString::from_raw(s));
    }
}
