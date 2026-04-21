use std::fs;
use std::path::PathBuf;
use tauri::Manager;

fn inventory_file(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("inventory.json"))
}

#[tauri::command]
fn load_inventory(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let path = inventory_file(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    fs::read_to_string(path).map_err(|e| e.to_string()).map(Some)
}

#[tauri::command]
fn save_inventory(app: tauri::AppHandle, data: String) -> Result<(), String> {
    let path = inventory_file(&app)?;
    fs::write(path, data).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![load_inventory, save_inventory])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
