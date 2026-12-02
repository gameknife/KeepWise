use super::*;

#[tauri::command]
pub fn analysis_export_snapshot(
    app: AppHandle,
    req: AnalysisExportRequest,
) -> Result<Value, String> {
    let db_path = resolve_ledger_db_path(&app)?;
    analysis_export_snapshot_at_db_path(&db_path, req)
}

#[tauri::command]
pub fn analysis_export_write_file(path: String, content: String) -> Result<Value, String> {
    let target = path.trim();
    if target.is_empty() {
        return Err("path 必填".to_string());
    }
    let path = Path::new(target);
    if path
        .extension()
        .and_then(|v| v.to_str())
        .map(|v| v.to_lowercase() != "md")
        .unwrap_or(true)
    {
        return Err("导出文件必须以 .md 结尾".to_string());
    }
    let bytes = content.as_bytes();
    if bytes.len() > MAX_EXPORT_BYTES {
        return Err("导出内容超过 10MB 上限".to_string());
    }
    if let Some(parent) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
        std::fs::create_dir_all(parent).map_err(|e| format!("创建导出目录失败: {e}"))?;
    }
    std::fs::write(path, bytes).map_err(|e| format!("写入 Markdown 文件失败: {e}"))?;
    Ok(json!({
        "written": true,
        "path": path.to_string_lossy().to_string(),
        "bytes": bytes.len(),
    }))
}

const PNG_SIGNATURE: [u8; 8] = [0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A];
const MAX_SHARE_POSTER_BYTES: usize = 20 * 1024 * 1024;

// 将前端画布生成的分享海报（base64 PNG）写入用户选择的路径
#[tauri::command]
pub fn share_poster_write_png(path: String, png_base64: String) -> Result<Value, String> {
    use base64::Engine as _;

    let target = path.trim();
    if target.is_empty() {
        return Err("path 必填".to_string());
    }
    let path = Path::new(target);
    if path
        .extension()
        .and_then(|v| v.to_str())
        .map(|v| v.to_lowercase() != "png")
        .unwrap_or(true)
    {
        return Err("分享海报必须保存为 .png 文件".to_string());
    }
    let encoded = png_base64
        .trim()
        .trim_start_matches("data:image/png;base64,");
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(encoded)
        .map_err(|e| format!("海报图片数据无效: {e}"))?;
    if !bytes.starts_with(&PNG_SIGNATURE) {
        return Err("海报图片数据不是 PNG 格式".to_string());
    }
    if bytes.len() > MAX_SHARE_POSTER_BYTES {
        return Err("海报图片超过 20MB 上限".to_string());
    }
    if let Some(parent) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
        std::fs::create_dir_all(parent).map_err(|e| format!("创建保存目录失败: {e}"))?;
    }
    std::fs::write(path, &bytes).map_err(|e| format!("写入海报图片失败: {e}"))?;
    Ok(json!({
        "written": true,
        "path": path.to_string_lossy().to_string(),
        "bytes": bytes.len(),
    }))
}
