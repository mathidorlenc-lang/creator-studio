import fs from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
const { productName, version } = JSON.parse(
  fs.readFileSync("package.json", "utf8"),
);
if (!/^[\w -]+$/.test(productName) || !/^\d+\.\d+\.\d+$/.test(version))
  throw Error("Check name/version");
const root = "release/portable";
const files = [],
  dirs = [];
for (const p of fs.readdirSync(root, { recursive: true })) {
  if (!/^[\w. ()\\-]+$/.test(p)) throw Error("Unsafe installer filename: " + p);
  if (fs.statSync(join(root, p)).isDirectory()) dirs.unshift(p);
  else files.push(p);
}
const nsis = process.env.MAKENSIS || "C:/Program Files (x86)/NSIS/makensis.exe";
const script = String.raw`
Unicode true
RequestExecutionLevel user
VIProductVersion "${version}.0"
VIAddVersionKey "ProductName" "${productName}"
VIAddVersionKey "CompanyName" "Creator Studio contributors"
VIAddVersionKey "FileDescription" "${productName} Setup"
VIAddVersionKey "FileVersion" "${version}"
VIAddVersionKey "ProductVersion" "${version}"
VIAddVersionKey "LegalCopyright" "Creator Studio contributors"
Name "${productName}"
OutFile "${resolve("release", productName + " Setup " + version + ".exe")}"
InstallDir "$LOCALAPPDATA\Programs${"\\"}${productName}"
SetCompressor zlib
!include "MUI2.nsh"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\CreatorStudio"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "English"
Section
SetOutPath "$INSTDIR"
File /r "${resolve(root)}\*"
WriteUninstaller "$INSTDIR\Uninstall.exe"
StrCmp "$INSTDIR" "$LOCALAPPDATA\Programs${"\\"}${productName}" 0 done
CreateShortCut "$SMPROGRAMS${"\\"}${productName}.lnk" "$INSTDIR\electron.exe"
WriteRegStr HKCU "${"\x24{KEY}"}" "DisplayName" "${productName}"
WriteRegStr HKCU "${"\x24{KEY}"}" "DisplayVersion" "${version}"
WriteRegStr HKCU "${"\x24{KEY}"}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
done:
SectionEnd
Section "Uninstall"
StrCmp "$INSTDIR" "$LOCALAPPDATA\Programs${"\\"}${productName}" 0 filesOnly
Delete "$SMPROGRAMS${"\\"}${productName}.lnk"
DeleteRegKey HKCU "${"\x24{KEY}"}"
filesOnly:
${files.map((f) => 'Delete "$INSTDIR\\' + f + '"').join("\n")}
${dirs
  .sort((a, b) => b.length - a.length)
  .map((d) => 'RMDir "$INSTDIR\\' + d + '"')
  .join("\n")}
Delete "$INSTDIR\Uninstall.exe"
RMDir "$INSTDIR"
SectionEnd
`;
fs.writeFileSync("release/setup.nsi", "\ufeff" + script);
execFileSync(nsis, ["/V2", resolve("release/setup.nsi")], { stdio: "inherit" });
