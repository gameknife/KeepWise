fn main() {
    // 图标重烘后需重新嵌入 exe 资源与窗口图标；tauri-build 默认不跟踪 icons 目录
    println!("cargo:rerun-if-changed=icons");
    tauri_build::build()
}
