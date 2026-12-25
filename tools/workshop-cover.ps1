#requires -Version 7.0
[CmdletBinding()]
param(
    [string]$Image = (Join-Path $PSScriptRoot '..\workshop\Duplicant-Studio-Cover.gif'),
    [string]$GameDir = 'E:\SteamLibrary\steamapps\common\OxygenNotIncluded',
    [switch]$Publish
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = (Get-Item -LiteralPath $Image -ErrorAction Stop).FullName
$data = Join-Path $GameDir 'OxygenNotIncluded_Data'
$managed = Join-Path $data 'Managed'
$api = Join-Path $data 'Plugins\x86_64\steam_api64.dll'
if (!(Test-Path -LiteralPath $api)) { throw '请用 -GameDir 指定缺氧的安装目录。' }
$picture = [System.Drawing.Image]::FromFile($source)
try {
    $formats = @{'.gif'='Gif'; '.png'='Png'; '.jpg'='Jpeg'; '.jpeg'='Jpeg'}
    $format = $formats[[IO.Path]::GetExtension($source).ToLowerInvariant()]
    if (!$format -or $picture.RawFormat.Guid -ne [Drawing.Imaging.ImageFormat]::$format.Guid) {
        throw '主封面需为 GIF、PNG 或 JPEG，扩展名应与实际格式一致。'
    }
    $frames = $picture.GetFrameCount([Drawing.Imaging.FrameDimension]::new($picture.FrameDimensionsList[0]))
    Write-Host "$source  $($picture.Width) × $($picture.Height)  $frames 帧"
    if ($picture.Width -ne $picture.Height) { Write-Warning '横图或竖图在主封面方框内可能有黑边。' }
} finally { $picture.Dispose() }

$work = Join-Path $root '.tmp\workshop-cover'
$job = Join-Path $work ([guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $job -Force | Out-Null
$envNames = @('TEMP','TMP','TMPDIR','DOTNET_CLI_HOME','DOTNET_NOLOGO','DOTNET_CLI_TELEMETRY_OPTOUT','NUGET_PACKAGES')
$previous = @{}
foreach ($name in $envNames) { $previous[$name] = [Environment]::GetEnvironmentVariable($name) }
Push-Location -LiteralPath $job
try {
    $env:TEMP = $env:TMP = $env:TMPDIR = $job
    $env:DOTNET_CLI_HOME = $work
    $env:DOTNET_NOLOGO = $env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
    $env:NUGET_PACKAGES = Join-Path $work 'packages'
    $sdk = (& dotnet --version)
    if ($LASTEXITCODE -or $sdk -notmatch '^(\d+)\.') { throw '需要 .NET SDK 5 或更高版本。' }
    $target = "net$($Matches[1]).0"
    $refs = [Security.SecurityElement]::Escape($managed)
    @"
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>$target</TargetFramework>
    <PlatformTarget>x64</PlatformTarget>
    <NuGetAudit>false</NuGetAudit>
  </PropertyGroup>
  <ItemGroup>
    <Reference Include="com.rlabrecque.steamworks.net" HintPath="$refs\com.rlabrecque.steamworks.net.dll" />
    <Reference Include="UnityEngine.CoreModule" HintPath="$refs\UnityEngine.CoreModule.dll" />
  </ItemGroup>
</Project>
"@ | Set-Content -LiteralPath 'Cover.csproj' -Encoding utf8
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'WorkshopCover.cs') -Destination $job
    & dotnet build Cover.csproj --source $job --nologo -v:q -o bin
    if ($LASTEXITCODE) { throw '封面工具编译失败。' }
    Copy-Item -LiteralPath $api -Destination bin
    # Use the original Oxygen Not Included Uploader for its RemoteStorage item.
    Set-Content -LiteralPath 'steam_appid.txt' -Value '636750' -Encoding ascii
    $mode = if ($Publish) { 'publish' } else { 'check' }
    & dotnet ./bin/Cover.dll $source $mode
    if ($LASTEXITCODE) { throw "请检查 Steam 返回的信息。工作目录 $job" }
} finally {
    Pop-Location
    foreach ($name in $envNames) { [Environment]::SetEnvironmentVariable($name, $previous[$name]) }
}
