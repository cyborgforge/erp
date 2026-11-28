import { BrowserWindow as e, app as t } from "electron";
import n from "node:path";
import { fileURLToPath as r } from "node:url";
// electron/main.ts
var i = n.dirname(r(import.meta.url));
function a() {
	let t = new e({
		width: 1440,
		height: 900,
		minWidth: 1024,
		minHeight: 700,
		title: "ERP POS",
		webPreferences: {
			preload: n.join(i, "preload.mjs"),
			contextIsolation: !0,
			nodeIntegration: !1
		}
	});
	process.env.VITE_DEV_SERVER_URL ? t.loadURL(process.env.VITE_DEV_SERVER_URL) : t.loadFile(n.join(i, "../dist/index.html"));
}
t.whenReady().then(() => {
	a(), t.on("activate", () => {
		e.getAllWindows().length === 0 && a();
	});
}), t.on("window-all-closed", () => {
	process.platform !== "darwin" && t.quit();
});
export {};
