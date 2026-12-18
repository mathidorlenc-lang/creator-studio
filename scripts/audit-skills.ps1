param([string]$Originals=(Join-Path $HOME 'Downloads'))
$ErrorActionPreference='Stop'
$report=@('# Audit des originaux · Creator Studio','', 'Comparaison binaire avec les ZIP fournis. Les lignes incluent la dernière ligne même sans saut final. Les octets décompressés incluent la configuration et le SVG. Le contexte contient SKILL.md et toutes les annexes Markdown du skill sélectionné (manuellement ou automatiquement). Les autres fichiers restent consultables et archivés.','')
foreach($skill in (Get-Content content/skills/index.json -Raw | ConvertFrom-Json)){
$id=$skill.id
$original=Join-Path $Originals "$id.zip"
$zip=[IO.Compression.ZipFile]::OpenRead($original)
try{
 $digest=(Get-FileHash $original).Hash
 $size=(Get-Item $original).Length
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
 $sum="$($skill.name) · $($rows.Count) fichiers · $lines lignes · $bytes octets de chaque côté · ZIP de $size octets pour le ZIP fourni"
 Write-Output $sum
 $report+=@("## $sum",'',"Fichiers originaux vérifiés. SHA-256 du ZIP fourni $digest. Aucun écart.",'','| Fichier | Original | Intégré | Lignes | SHA-256 commun |','|---|---:|---:|---:|---|')+$rows+@('')
} finally {$zip.Dispose()}
}
New-Item .build -ItemType Directory -Force | Out-Null
Set-Content .build/skills-report.md -Value $report -Encoding utf8
