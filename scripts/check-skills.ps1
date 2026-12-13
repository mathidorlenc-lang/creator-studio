param([string]$Archive="web-dist/Creator-Studio-Skills.zip")
$ErrorActionPreference="Stop"
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path $Archive).Path)
try {
  $seen=[Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
  $expected=@{}
  foreach ($skill in (Get-Content content/skills/index.json -Raw | ConvertFrom-Json)) {
    foreach ($item in (Get-ChildItem "content/skills/$($skill.id)" -File -Recurse)) {
      $name=[IO.Path]::GetRelativePath((Resolve-Path content/skills).Path,$item.FullName).Replace('\','/')
      $expected[$name]=(Get-FileHash -LiteralPath $item.FullName).Hash
    }
  }
  foreach($entry in $zip.Entries) {
    $name=$entry.FullName
    if(!$seen.Add($name) -or $name -cnotin $expected.Keys){throw "Unexpected entry $name"}
    $stream=$entry.Open()
    try {if((Get-FileHash -InputStream $stream).Hash -ne $expected[$name]){throw "Modified file $name"}}
    finally {$stream.Dispose()}
  }
  if($seen.Count -ne 21 -or $seen.Count -ne $expected.Count){throw "Missing files"}
  Write-Output "$Archive - 21 files verified (SHA-256)"
} finally {$zip.Dispose()}
