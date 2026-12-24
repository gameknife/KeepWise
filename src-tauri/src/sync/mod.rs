//! KeepWise COS end-to-end encrypted sync commands backed by shared `keep-sync-cos`
//! using `ChannelProfile::keepwise()` (100% compatible with existing `kwsync2_` / `kwsync1_` channels).

use crate::ledger_db::{apply_embedded_migrations, resolve_ledger_db_path};
use crate::portable::resolve_runtime_paths;
use crate::rules_store::{export_rules_as_csv_binaries, import_csv_binaries_into_db};
use chrono::Utc;
use keep_sync_cos::{
    AttachmentBinary, ChannelProfile, SyncAutoPolicyResult, SyncConnectionTestResult, SyncEngine,
    SyncMaterial, SyncPayloadAdapter, SyncReconcileResult, SyncRemotePollResult,
    SyncResolveConflictRequest, SyncResolveConflictResult, SyncSetAutoPolicyRequest,
    SyncSetupCreateRequest, SyncSetupCreateResult, SyncSetupLinkRequest, SyncSetupLinkResult,
    SyncShareCodeGenerateRequest, SyncShareCodeParseRequest, SyncShareCodeParseResult,
    SyncShareCodeResult, SyncStatus,
};
use std::collections::BTreeMap;
use std::fs;
use std::path::PathBuf;
use tauri::{async_runtime, AppHandle};

mod merge;

struct KeepWiseSyncAdapter {
    app: AppHandle,
}

impl KeepWiseSyncAdapter {
    fn new(app: AppHandle) -> Self {
        Self { app }
    }
}

impl SyncPayloadAdapter for KeepWiseSyncAdapter {
    fn sync_dir(&self, create: bool) -> Result<PathBuf, String> {
        let sync_dir = resolve_runtime_paths(&self.app)?.sync_dir;
        if create {
            fs::create_dir_all(&sync_dir).map_err(|e| format!("创建同步目录失败: {e}"))?;
        }
        Ok(sync_dir)
    }

    fn read_local(&self) -> Result<SyncMaterial, String> {
        let db_path = resolve_ledger_db_path(&self.app)?;
        if let Ok(conn) = rusqlite::Connection::open(&db_path) {
            let _ = conn.execute_batch("PRAGMA wal_checkpoint(TRUNCATE);");
        }
        let primary_bytes = fs::read(&db_path).map_err(|e| format!("读取本地数据库失败: {e}"))?;
        let attachments = export_rules_as_csv_binaries(&db_path)?
            .into_iter()
            .map(|(name, bytes)| AttachmentBinary { name, bytes })
            .collect::<Vec<_>>();
        Ok(SyncMaterial {
            primary_bytes,
            attachments,
        })
    }

    fn write_local(&self, material: &SyncMaterial) -> Result<(), String> {
        let db_path = resolve_ledger_db_path(&self.app)?;
        if let Some(parent) = db_path.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("创建数据库目录失败: {e}"))?;
        }
        let db_tmp = db_path.with_extension("sync.tmp.db");
        fs::write(&db_tmp, &material.primary_bytes)
            .map_err(|e| format!("写入数据库临时文件失败: {e}"))?;
        if let Err(err) = fs::rename(&db_tmp, &db_path) {
            let _ = fs::remove_file(&db_path);
            fs::rename(&db_tmp, &db_path)
                .map_err(|_| format!("替换数据库文件失败: {err}"))?;
        }
        // Clear any stale SQLite WAL/SHM sidecars so old frames are never replayed onto the pulled DB.
        let base_str = db_path.to_string_lossy();
        let _ = fs::remove_file(format!("{base_str}-wal"));
        let _ = fs::remove_file(format!("{base_str}-shm"));

        let _ = apply_embedded_migrations(&db_path);
        if !material.attachments.is_empty() {
            let csv_pairs = material
                .attachments
                .iter()
                .map(|r| (r.name.clone(), r.bytes.clone()))
                .collect::<Vec<_>>();
            let _ = import_csv_binaries_into_db(&db_path, &csv_pairs);
        }
        Ok(())
    }

    fn merge_materials(
        &self,
        remote: &SyncMaterial,
        local: &SyncMaterial,
    ) -> Result<SyncMaterial, String> {
        let primary_bytes = merge::merge_sqlite_db_bytes(&remote.primary_bytes, &local.primary_bytes)?;
        let mut rules_by_name = BTreeMap::<String, Vec<u8>>::new();
        for rule in &remote.attachments {
            rules_by_name.insert(rule.name.clone(), rule.bytes.clone());
        }
        for rule in &local.attachments {
            rules_by_name.insert(rule.name.clone(), rule.bytes.clone());
        }
        let attachments = rules_by_name
            .into_iter()
            .map(|(name, bytes)| AttachmentBinary { name, bytes })
            .collect::<Vec<_>>();
        Ok(SyncMaterial {
            primary_bytes,
            attachments,
        })
    }

    fn backup_local_for_conflict(&self, prefix: &str) -> Result<PathBuf, String> {
        let db_path = resolve_ledger_db_path(&self.app)?;
        let backup_name = format!("{prefix}-{}.db", Utc::now().format("%Y%m%d-%H%M%S"));
        let backup_path = db_path.with_file_name(backup_name);
        fs::copy(&db_path, &backup_path).map_err(|e| format!("备份冲突数据库失败: {e}"))?;
        Ok(backup_path)
    }
}

fn engine(app: AppHandle) -> SyncEngine<KeepWiseSyncAdapter> {
    SyncEngine::new(ChannelProfile::keepwise(), KeepWiseSyncAdapter::new(app))
}

#[tauri::command]
pub fn sync_setup_create(
    app: AppHandle,
    req: SyncSetupCreateRequest,
) -> Result<SyncSetupCreateResult, String> {
    engine(app).setup_create(req)
}

#[tauri::command]
pub fn sync_share_code_generate(
    app: AppHandle,
    req: SyncShareCodeGenerateRequest,
) -> Result<SyncShareCodeResult, String> {
    engine(app).share_code_generate(req)
}

#[tauri::command]
pub fn sync_share_code_parse(
    req: SyncShareCodeParseRequest,
) -> Result<SyncShareCodeParseResult, String> {
    SyncEngine::<KeepWiseSyncAdapter>::share_code_parse(ChannelProfile::keepwise(), req)
}

#[tauri::command]
pub fn sync_setup_link(
    app: AppHandle,
    req: SyncSetupLinkRequest,
) -> Result<SyncSetupLinkResult, String> {
    engine(app).setup_link(req)
}

#[tauri::command]
pub fn sync_test_connection(app: AppHandle) -> Result<SyncConnectionTestResult, String> {
    engine(app).test_connection()
}

#[tauri::command]
pub fn sync_status(app: AppHandle) -> Result<SyncStatus, String> {
    engine(app).status()
}

#[tauri::command]
pub async fn sync_poll_remote_update(app: AppHandle) -> Result<SyncRemotePollResult, String> {
    async_runtime::spawn_blocking(move || engine(app).poll_remote_update())
        .await
        .map_err(|e| format!("同步轮询任务失败: {e}"))?
}

#[tauri::command]
pub async fn sync_reconcile(app: AppHandle) -> Result<SyncReconcileResult, String> {
    async_runtime::spawn_blocking(move || engine(app).reconcile())
        .await
        .map_err(|e| format!("同步任务失败: {e}"))?
}

#[tauri::command]
pub fn sync_resolve_conflict(
    app: AppHandle,
    req: SyncResolveConflictRequest,
) -> Result<SyncResolveConflictResult, String> {
    engine(app).resolve_conflict(req)
}

#[tauri::command]
pub fn sync_set_auto_policy(
    app: AppHandle,
    req: SyncSetAutoPolicyRequest,
) -> Result<SyncAutoPolicyResult, String> {
    engine(app).set_auto_policy(req)
}

#[cfg(test)]
mod tests {
    use keep_sync_cos::{
        build_snapshot_bytes, decrypt_share_payload, derive_workspace_sync_key, encode_rfc3986,
        encrypt_share_payload, now_iso, parse_list_objects_snapshot_entries,
        parse_snapshot_bytes_for_ref, xml_first_tag_text, AttachmentBinary, ChannelProfile,
        ShareCodePayload, SyncMaterial, SYNC_PROVIDER,
    };

    #[test]
    fn keepwise_share_code_roundtrip_ok() {
        let profile = ChannelProfile::keepwise();
        let payload = ShareCodePayload {
            provider: SYNC_PROVIDER.to_string(),
            endpoint: "https://cos.ap-shanghai.myqcloud.com".to_string(),
            region: "ap-shanghai".to_string(),
            bucket: "keepwise-sync-ap-shanghai-1234567890".to_string(),
            prefix: "keepwise-sync".to_string(),
            workspace_id: "ws-1".to_string(),
            access_key_id: "AKIDEXAMPLE".to_string(),
            secret_key: "SECRETEXAMPLE".to_string(),
            app_id: Some("1234567890".to_string()),
            session_token: None,
            path_style: true,
            issued_at: now_iso(),
        };
        let code = encrypt_share_payload(profile, "pass-123", &payload).expect("encrypt");
        assert!(code.starts_with("kwsync2_"));
        let decoded = decrypt_share_payload(profile, "pass-123", &code).expect("decrypt");
        assert_eq!(decoded.endpoint, payload.endpoint);
        assert_eq!(decoded.bucket, payload.bucket);
        assert_eq!(decoded.secret_key, payload.secret_key);
    }

    #[test]
    fn keepwise_snapshot_roundtrip_ok() {
        let profile = ChannelProfile::keepwise();
        let key = derive_workspace_sync_key(profile, "sync-pass", "ws-1").expect("derive");
        let material = SyncMaterial {
            primary_bytes: b"db-bytes".to_vec(),
            attachments: vec![AttachmentBinary {
                name: "merchant_map.csv".to_string(),
                bytes: b"a,b,c".to_vec(),
            }],
        };
        let snap = build_snapshot_bytes(&material, &key, "snap-test", None, "device-a")
            .expect("build snapshot");
        let decoded = parse_snapshot_bytes_for_ref(
            &snap.bytes,
            &key,
            Some("snap-test"),
            None,
            Some(&snap.plain_hash),
        )
        .expect("parse snapshot");
        assert_eq!(decoded.primary_bytes, material.primary_bytes);
        assert_eq!(decoded.attachments.len(), 1);
        assert_eq!(decoded.attachments[0].name, "merchant_map.csv");
        assert_eq!(encode_rfc3986("a/b"), "a%2Fb");
        let entries = parse_list_objects_snapshot_entries(
            "<ListBucketResult><IsTruncated>false</IsTruncated><Contents><Key>keepwise-sync/ws/snapshots/a.kwsnap</Key><LastModified>2026-05-25T10:00:00.000Z</LastModified></Contents></ListBucketResult>",
            profile.snapshot_ext,
        );
        assert_eq!(entries.len(), 1);
        assert_eq!(
            xml_first_tag_text("<x><IsTruncated>false</IsTruncated></x>", "IsTruncated").as_deref(),
            Some("false")
        );
    }
}
