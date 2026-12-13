import { contextBridge, ipcRenderer } from "electron";
const call = (name: string) => (arg?: unknown) => ipcRenderer.invoke(name, arg);
const bridge = {
  storeImage: call("storeImage"),
  original: call("original"),
  space: call("space"),
  copy: call("copy"),
  load: call("load"),
  save: call("save"),
  account: call("account"),
  generate: call("generate"),
  stop: call("stop"),
  open: call("open"),
  download: call("download"),
  restore: call("restore"),
  erase: call("erase"),
  delta: (cb: (s: string) => void) => {
    const handler = (_: unknown, s: string) => cb(s);
    ipcRenderer.on("delta", handler);
    return () => {
      ipcRenderer.off("delta", handler);
    };
  },
};
contextBridge.exposeInMainWorld("studio", bridge);
declare global {
  interface Window {
    studio: typeof bridge;
  }
}
