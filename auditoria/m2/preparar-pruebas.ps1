# ParroDoc RC1 M2 - isolated local test launcher. ASCII for Windows PowerShell 5.1.
# Run only on a trusted PC with fictitious data. No downloads or network exposure.
[CmdletBinding()]
param(
    [string]$Source = (Join-Path $PSScriptRoot '..\..'),
    [ValidateSet('Edge','Chrome')][string]$Browser = 'Edge',
    [ValidateRange(1024,65535)][int]$Port = 18765,
    [switch]$PrepareOnly
)
$ErrorActionPreference = 'Stop'
$base = 'c22bebe5f57dd716e31cfc1e964ee11e71a47faf'
$expected = [ordered]@{
    'index.html' = '9dcab42825ad59fa7fa519b482cb986fb1cffd48'
    'sw.js' = '877d02af265a08be00c037a1c9096d33be94bc1b'
    'manifest.webmanifest' = '1ccd9a9e9ea138071c3aeda76606fd41a6438ff1'
    'icon.svg' = 'dc2784a2c0d850f92d5bdd69b926d15ecceb70cc'
}
function Get-GitBlobHash([string]$Path) {
    $bytes = [IO.File]::ReadAllBytes($Path)
    $prefix = [Text.Encoding]::ASCII.GetBytes(('blob ' + $bytes.Length.ToString([Globalization.CultureInfo]::InvariantCulture)))
    $stream = New-Object IO.MemoryStream
    $sha = [Security.Cryptography.SHA1]::Create()
    try {
        $stream.Write($prefix,0,$prefix.Length)
        $stream.WriteByte(0)
        $stream.Write($bytes,0,$bytes.Length)
        $stream.Position = 0
        return ([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-','').ToLowerInvariant()
    } finally { $sha.Dispose(); $stream.Dispose() }
}
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
foreach($name in $expected.Keys) {
    $file = Join-Path $sourcePath $name
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing: $name" }
    $actual = Get-GitBlobHash $file
    if ($actual -ne $expected[$name]) { throw "Integrity mismatch: $name. Expected $($expected[$name]); observed $actual. Use the exact audited ZIP; do not bypass this check." }
}
$root = Join-Path ([IO.Path]::GetTempPath()) ('ParroDoc-RC1-M2-test-' + [Guid]::NewGuid().ToString('N'))
$site = Join-Path $root 'site'
$profile = Join-Path $root 'browser-profile'
New-Item -ItemType Directory -Path $site,$profile | Out-Null
foreach($name in $expected.Keys) {
    $target = Join-Path $site $name
    Copy-Item -LiteralPath (Join-Path $sourcePath $name) -Destination $target
    if ((Get-GitBlobHash $target) -ne $expected[$name]) { throw "Copy integrity mismatch: $name" }
}
$receipt = [ordered]@{base=$base;prepared=(Get-Date -Format o);port=$Port;files=$expected;status='PREPARED_NOT_TESTED'}
$receipt | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $root 'preparation.json') -Encoding UTF8
Write-Host "Verified audited files. Test folder: $root"
Write-Host 'Use fictitious data only. No physical test has been certified.'
if ($PrepareOnly) { return }
$python = Get-Command py.exe -ErrorAction SilentlyContinue
$prefixArgs = @('-3')
if (-not $python) { $python = Get-Command python.exe -ErrorAction SilentlyContinue; $prefixArgs = @() }
if (-not $python) { throw 'Python 3 not available. Install it from python.org or use -PrepareOnly.' }
if ($Browser -eq 'Edge') {
    $paths = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe","$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe","$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe")
} else {
    $paths = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")
}
$exe = $paths | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
if (-not $exe) { throw "$Browser not found. Install it or select the other browser." }
$listener = New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Loopback),$Port
try { $listener.Start() } catch { throw "Port $Port unavailable. Choose an unused port." } finally { $listener.Stop() }
$stdout = Join-Path $root 'server-out.log'
$stderr = Join-Path $root 'server-error.log'
$args = $prefixArgs + @('-m','http.server',"$Port",'--bind','127.0.0.1')
$server = Start-Process -FilePath $python.Source -ArgumentList $args -WorkingDirectory $site -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru -WindowStyle Hidden
$url = "http://127.0.0.1:$Port/"
try {
    $ready = $false
    for($i=0;$i -lt 30;$i++) {
        $server.Refresh()
        if($server.HasExited) { throw "Local server exited. See $stderr" }
        try {
            $response = Invoke-WebRequest -Uri ($url+'manifest.webmanifest') -UseBasicParsing -TimeoutSec 2
            if ($response.StatusCode -eq 200) { $ready=$true; break }
        } catch {}
        Start-Sleep -Milliseconds 250
    }
    if(-not $ready) { throw 'Local server not ready.' }
    Start-Process -FilePath $exe -ArgumentList @("--user-data-dir=`"$profile`"",'--no-first-run',$url) | Out-Null
    Write-Host "Local test URL: $url"
    Write-Host "Isolated browser profile: $profile"
    Write-Host "For Android (authorized USB device): adb reverse tcp:$Port tcp:$Port"
    Write-Host 'Keep this window open. Do not enter production data.'
    Read-Host 'Press Enter to stop only this local server' | Out-Null
} finally {
    $server.Refresh()
    if(-not $server.HasExited) { Stop-Process -Id $server.Id -ErrorAction SilentlyContinue }
    Write-Host "Server stopped. Test files retained: $root"
    Write-Host 'Close the isolated browser and retain only fictitious evidence as needed.'
}
