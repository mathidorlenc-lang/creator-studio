param([string]$Originals=(Join-Path $HOME 'Downloads'))
$ErrorActionPreference='Stop'
$report=@('# Audit des originaux · 0.8.1','', 'Comparaison binaire avec les ZIP fournis. Les lignes incluent la dernière ligne même sans saut final. Les octets décompressés incluent la configuration et le SVG. Le contexte contient SKILL.md et toutes les annexes Markdown du skill sélectionné (manuellement ou automatiquement). Les autres fichiers restent consultables et archivés.','')
foreach($skill in (Get-Content content/skills/index.json -Raw | ConvertFrom-Json)){
$id=$skill.id
$original=Join-Path $Originals "$id.zip"
$zip=[IO.Compression.ZipFile]::OpenRead($original)
try{
 $digest=(Get-FileHash $original).Hash
 $size=(Get-Item $original).Length
 if($digest -ne (Get-FileHash "content/skills/$id.zip").Hash){throw "Archive $id"}
 $rows=@(); $lines=0;$bytes=0
 foreach($file in $zip.Entries){
 if(!$file.Name){continue}
 $name=$file.FullName
 if(!$name.StartsWith("$id/") -or $name.Contains('..')){throw 'Path'}
 $stream=$file.Open()
 $hash=[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($stream));$stream.Dispose()
 $local="content/skills/$name"
 if($hash -ne (Get-FileHash -LiteralPath $local).Hash){throw $name}
 $count=[IO.File]::ReadAllLines((Resolve-Path -LiteralPath $local).Path).Length
 $bytes+=$file.Length;$lines+=$count
 $rows+="| $name | $($file.Length) | $((Get-Item -LiteralPath $local).Length) | $count | $hash |"
 }
 if($rows.Count -ne (Get-ChildItem "content/skills/$id" -Recurse -File).Count){throw "Count $id"}
 $sum="$($skill.name) · $($rows.Count) fichiers · $lines lignes · $bytes octets de chaque côté · ZIP de $size octets chacun"
 Write-Output $sum
 $report+=@("## $sum",'',"ZIP identiques, SHA-256 $digest. Aucun écart.",'','| Fichier | Original | Intégré | Lignes | SHA-256 commun |','|---|---:|---:|---:|---|')+$rows+@('')
} finally {$zip.Dispose()}
}
Set-Content docs/SKILLS-08.md -Value $report -Encoding utf8
