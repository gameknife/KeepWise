import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { UpdateApi, UpdateInfo, UpdateProgress } from "@keep-suite/ui";

export const keepwiseUpdateApi: UpdateApi = {
  check: () => invoke<UpdateInfo | null>("keep_update_check"),
  install: () => invoke<void>("keep_update_install"),
  openNotes: () => invoke<void>("keep_update_open_notes"),
  onProgress: (cb) => listen<UpdateProgress>("keep-update-progress", (e) => cb(e.payload)),
};
