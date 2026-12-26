#requires -Version 7.4
[CmdletBinding()]
param([string]$Pack = (Join-Path $PSScriptRoot '..\examples\MyFirstPack'))
$ErrorActionPreference='Stop'
$folder=(Get-Item -LiteralPath $Pack).FullName
$schema=Join-Path $PSScriptRoot '..\examples\duplicant-studio.schema.json'
foreach($file in 'mod.yaml','mod_info.yaml','strings\duplicant-studio.json'){
    if(!(Test-Path -LiteralPath (Join-Path $folder $file) -PathType Leaf)){throw "Missing $file"}
}
$meta=Get-Content -LiteralPath (Join-Path $folder 'mod.yaml') -Raw -Encoding UTF8
if($meta -notmatch '(?m)^\s*staticID:\s*["'']?([^\s"''#]+)'){throw 'Missing staticID in mod.yaml'}
$packId=$Matches[1]
if($packId -in 'OSC.DuplicantStudio','OSC.TanjiroLucy'){throw "Reserved staticID $packId"}
if(Get-ChildItem -LiteralPath $folder -Filter DuplicantStudio.dll -File -Force -Recurse){throw 'Remove the main mod DLL from the extension'}
$manifest=Get-Item -LiteralPath (Join-Path $folder 'strings\duplicant-studio.json')
if($manifest.Length -gt 1MB){throw 'Manifest exceeds 1 MiB'}
$json=Get-Content -LiteralPath $manifest.FullName -Raw -Encoding UTF8
# Preserve duplicate names until after checking them. ConvertFrom-Json may overwrite them.
function Assert-UniqueKeys([System.Text.Json.JsonElement]$Node){
    if($Node.ValueKind -ne [System.Text.Json.JsonValueKind]::Object){return}
    $names=[Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach($item in $Node.EnumerateObject()){
        if(!$names.Add($item.Name)){throw "Duplicate field or ID $($item.Name)"}
        Assert-UniqueKeys $item.Value
    }
}
$doc=[System.Text.Json.JsonDocument]::Parse($json,[System.Text.Json.JsonDocumentOptions]@{MaxDepth=8})
try{Assert-UniqueKeys $doc.RootElement}finally{$doc.Dispose()}
if(!(Test-Json -Json $json -SchemaFile $schema)){throw 'Invalid Duplicant Studio v1 manifest'}
$people=($json|ConvertFrom-Json -AsHashtable -Depth 8).Characters
foreach($id in $people.Keys){
    if($id -like 'OSC_TANJIROLUCY_*'){throw "Reserved character ID $id"}
    $person=$people[$id]
    $custom=@($person.Hair,$person.Body,$person.Face,$person.Pants,$person.EyeStyle) | Where-Object {
        $_ -match '^(hair|torso|headshape|pelvis|eyes)_' -and $_ -notmatch '^((hair|torso|headshape|pelvis)_osc_(7e85383a|5b9d8ea2)|eyes_osc_5b9d8ea2)$'
    }
    if($custom -and !$person.Anim){throw "$id needs Anim for $custom"}
    if(!$person.Anim){continue}
    $anim=$person.Anim
    if($anim -cnotmatch '\A[a-z][a-z0-9_]{0,110}\z'){throw "Invalid Anim for $id"}
    foreach($suffix in '.png','_anim.bytes','_build.bytes'){
        $path=Join-Path $folder "anim\assets\$anim\$anim$suffix"
        if(!(Test-Path -LiteralPath $path -PathType Leaf) -or !(Get-Item -LiteralPath $path).Length){throw "Missing or empty $path"}
    }
}
Write-Output "OK $packId ($($people.Count) characters). Verify part IDs, animation frames and placement in game."
