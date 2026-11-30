use super::*;

#[tauri::command]
pub fn cmb_eml_preview(app: AppHandle, req: CmbEmlPreviewRequest) -> Result<Value, String> {
    let source_path = resolve_source_path_text(req.source_path)?;
    let review_threshold =
        resolve_review_threshold(req.review_threshold, DEFAULT_REVIEW_THRESHOLD)?;
    let db_path = resolve_ledger_db_path(&app)?;
    cmb_eml_preview_from_db(Path::new(&source_path), review_threshold, &db_path)
}

#[tauri::command]
pub fn cmb_eml_import(app: AppHandle, req: CmbEmlImportRequest) -> Result<Value, String> {
    let source_path = resolve_source_path_text(req.source_path)?;
    let review_threshold =
        resolve_review_threshold(req.review_threshold, DEFAULT_REVIEW_THRESHOLD)?;
    let source_type = req
        .source_type
        .unwrap_or_else(|| DEFAULT_SOURCE_TYPE.to_string())
        .trim()
        .to_string();
    if source_type.is_empty() {
        return Err("source_type 不能为空".to_string());
    }
    let db_path = resolve_ledger_db_path(&app)?;
    cmb_eml_import_at_db_path_using_db_rules(
        &db_path,
        Path::new(&source_path),
        review_threshold,
        &source_type,
    )
}
