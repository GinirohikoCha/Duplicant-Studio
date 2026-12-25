[CmdletBinding()]
param(
    [string]$GameDir = 'E:\SteamLibrary\steamapps\common\OxygenNotIncluded',
    [switch]$TestBuild
)
$ErrorActionPreference='Stop'
$root=Split-Path -Path $PSScriptRoot -Parent
$managed=Join-Path $GameDir 'OxygenNotIncluded_Data\Managed'
if (!(Test-Path -LiteralPath (Join-Path $managed 'Assembly-CSharp.dll'))) { throw 'Set -GameDir to the OxygenNotIncluded installation.' }
$dotnet=(Get-Command dotnet).Source
$sdk=(& $dotnet --list-sdks | Select-Object -Last 1)
if($sdk -notmatch '^([^ ]+) \[(.+)\]') {throw 'No .NET SDK found'}
$compiler=Join-Path $Matches[2] ($Matches[1]+'\Roslyn\bincore\csc.dll')
$base=if($TestBuild){'.tmp\smoke'}else{'dist'}
$dir=Join-Path $root ($base+'\DuplicantStudio')
[void](New-Item -Path $dir -ItemType Directory -Force)
$refs=Get-ChildItem -LiteralPath $managed -File -Filter '*.dll' | Where-Object { $_.BaseName -match '^(mscorlib|System|System\.Core|System\.Runtime|netstandard|Assembly-CSharp(-firstpass)?|UnityEngine(\..+)?|Unity.TextMeshPro|0Harmony|Newtonsoft.Json)$' } | ForEach-Object { '/r:'+$_.FullName }
[string[]]$source=Get-ChildItem -Path (Join-Path $root 'native\*.cs') | ForEach-Object { $_.FullName }
if($TestBuild){$source+=Join-Path $root 'tests\Smoke.cs'}
$output=Join-Path $dir 'DuplicantStudio.dll'
& $dotnet $compiler /nologo /target:library /langversion:9 /noconfig /nostdlib+ /optimize+ /deterministic+ /utf8output /codepage:65001 "/out:$output" @refs @source
if($LASTEXITCODE){throw 'DuplicantStudio build failed'}
Copy-Item -Path (Join-Path $root 'native\*.yaml') -Destination $dir -Force
$assets=Join-Path $root 'native\builtins'
$manifest='strings\duplicant-studio.json'
$characters=(Get-Content -LiteralPath (Join-Path $assets $manifest) -Raw -Encoding UTF8 | ConvertFrom-Json).Characters
$expected=@('DuplicantStudio.dll','mod_info.yaml','mod.yaml',$manifest)
foreach($key in 'OSC_TANJIROLUCY_TANJIRO','OSC_TANJIROLUCY_LUCY'){
    $anim=$characters.$key.Anim
    if($anim -notmatch '^[a-z0-9_]+$'){throw "Invalid built-in animation for $key"}
    foreach($suffix in '.png','_anim.bytes','_build.bytes'){ $expected+="anim\assets\$anim\$anim$suffix" }
}
foreach($file in $expected[3..($expected.Count-1)]){
    $to=Join-Path $dir $file
    [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent $to))
    Copy-Item -LiteralPath (Join-Path $assets $file) -Destination $to -Force
}
# Keep the examples zipped so the game only discovers the main mod.
$creator=Join-Path $dir 'Creator'
[void](New-Item -ItemType Directory -Force -Path $creator)
$kit=Join-Path $root 'dist\creator\DuplicantStudio-Authors.zip'
$editor=Join-Path $root 'dist\ONI-Studio.html'
function Get-ArchiveHashes([string]$Path) {
    $archive=[IO.Compression.ZipFile]::OpenRead($Path)
    $hashes=@{}
    try {
        foreach($entry in $archive.Entries){
            if(!$entry.Name){continue}
            $stream=$entry.Open()
            try { $hashes.Add($entry.FullName.Replace('/','\'),(Get-FileHash -InputStream $stream).Hash) }
            finally { $stream.Dispose() }
        }
    } finally { $archive.Dispose() }
    return $hashes
}
$contents=Get-ArchiveHashes $kit
if ($contents['dist\ONI-Studio.html'] -ne (Get-FileHash -LiteralPath $editor).Hash -or
    !$contents['examples\README.md'] -or ($contents.Keys -match '\.dll$')) {
    throw 'Rebuild the author kit with node tools/author-kit.mjs before packaging.'
}
Copy-Item -LiteralPath $editor,$kit -Destination $creator -Force
$expected+=@('Creator\ONI-Studio.html','Creator\DuplicantStudio-Authors.zip')
$localeDir=Join-Path $creator 'locale'
[void](New-Item -ItemType Directory -Force -Path $localeDir)
foreach($language in 'zh','en'){
    $launch='<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../ONI-Studio.html#'+$language+'"><title>Duplicant Studio</title>'
    [IO.File]::WriteAllText((Join-Path $localeDir "$language.html"),$launch,[Text.UTF8Encoding]::new($false))
    $expected+="Creator\locale\$language.html"
}
$files=Get-ChildItem -LiteralPath $dir -File -Force -Recurse | ForEach-Object { $_.FullName.Substring($dir.Length+1) }
if(Compare-Object -ReferenceObject $expected -DifferenceObject $files){throw 'Unexpected files in the main mod. Check the output folder.'}
if(!$TestBuild){
    $binary=[IO.File]::ReadAllBytes($output)
    if([Text.Encoding]::Latin1.GetString($binary).Replace("`0",'').Contains('[OSC-Test]')){throw 'Test code in release DLL'}
    $zip=Join-Path $root 'dist\DuplicantStudio.zip'
    Compress-Archive -LiteralPath $dir -DestinationPath $zip -Force
    $packed=Get-ArchiveHashes $zip
    if($packed.Count -ne $expected.Count){throw 'Unexpected release archive contents'}
    foreach($file in $expected){
        if($packed["DuplicantStudio\$file"] -ne (Get-FileHash -LiteralPath (Join-Path $dir $file)).Hash){
            throw "Release archive mismatch: $file"
        }
    }
}
Write-Output $output
