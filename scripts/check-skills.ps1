param([string]$Archive="web-dist/Creator-Studio-Skills.zip")
$ErrorActionPreference="Stop"
function Test-SkillArchive([string]$File, [hashtable]$Expected) {
  $zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path $File).Path)
  try {
    $seen=[Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    foreach($entry in $zip.Entries) {
      $name=$entry.FullName
      if(!$seen.Add($name) -or $name -cnotin $Expected.Keys){throw "Unexpected entry $name"}
      $stream=$entry.Open()
      try {if((Get-FileHash -InputStream $stream).Hash -ne $Expected[$name]){throw "Modified file $name"}}
      finally {$stream.Dispose()}
    }
    if($seen.Count -ne $Expected.Count){throw "Missing files in $File"}
  } finally {$zip.Dispose()}
}
$all=@{'RIGHTS.md'=(Get-FileHash content/RIGHTS.md).Hash}
foreach ($skill in (Get-Content content/skills/index.json -Raw | ConvertFrom-Json)) {
  $individual=@{'RIGHTS.md'=$all['RIGHTS.md']}
  foreach ($item in (Get-ChildItem "content/skills/$($skill.id)" -File -Recurse)) {
    $name=[IO.Path]::GetRelativePath((Resolve-Path content/skills).Path,$item.FullName).Replace('\','/')
    $all[$name]=(Get-FileHash -LiteralPath $item.FullName).Hash
    $individual[$name]=$all[$name]
  }
  Test-SkillArchive "content/skills/$($skill.id).zip" $individual
}
if($all.Count -ne 22){throw "Unexpected file count"}
Test-SkillArchive $Archive $all
Write-Output "$Archive and individual packs - 21 originals + rights verified (SHA-256)"
