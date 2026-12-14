use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(
      tauri_plugin_log::Builder::default()
        .level(if cfg!(debug_assertions) {
          log::LevelFilter::Info
        } else {
          log::LevelFilter::Warn
        })
        .build(),
    )
    .invoke_handler(tauri::generate_handler![get_theme, set_theme])
    .setup(|_app| {
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}

fn storage_dir(app: &tauri::AppHandle) -> tauri::Result<std::path::PathBuf> {
  Ok(app.path().app_config_dir()?)
}

fn theme_file_path(app: &tauri::AppHandle) -> tauri::Result<std::path::PathBuf> {
  let mut dir = storage_dir(app)?;
  std::fs::create_dir_all(&dir)?;
  dir.push("theme.json");
  Ok(dir)
}

#[tauri::command]
fn get_theme(app: tauri::AppHandle) -> Result<String, String> {
  let path = theme_file_path(&app).map_err(|e| e.to_string())?;
  match std::fs::read_to_string(&path) {
    Ok(content) => {
      let value: serde_json::Value = serde_json::from_str(&content).map_err(|e| e.to_string())?;
      value
        .as_str()
        .map(|s| s.to_string())
        .ok_or_else(|| "theme not stored as string".to_string())
    }
    Err(_) => Ok("dark".to_string()),
  }
}

#[tauri::command]
fn set_theme(app: tauri::AppHandle, theme: String) -> Result<(), String> {
  let path = theme_file_path(&app).map_err(|e| e.to_string())?;
  let json = serde_json::to_string(&theme).map_err(|e| e.to_string())?;
  std::fs::write(&path, json).map_err(|e| e.to_string())?;
  Ok(())
}
