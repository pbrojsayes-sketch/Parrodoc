param([ValidateSet('Online','Offline','ServeOnly','VerifyOnly')][string]$Mode='Online')
$ErrorActionPreference='Stop'
$Build='r062a'
$Root=[IO.Path]::GetFullPath($PSScriptRoot)
$Port=18762
$Origin="http://127.0.0.1:$Port"
$Profile=Join-Path $Root 'perfil-exclusivo-F19-r062a'
$Marker=Join-Path $Profile 'PARRODOC-F19-PROFILE.txt'
$Utf8=New-Object Text.UTF8Encoding($false)
$Ascii=[Text.Encoding]::ASCII
$Expected=[ordered]@{
 'index.html'=@('text/html; charset=utf-8','b3b7d69a07a29b83e14a2bb58acb271995db68658a1e12a16bcd70defe67bd94')
 'sw.js'=@('text/javascript; charset=utf-8','6c964c5350bbd52bda14624819f7745cf54bd389e51231c6171eb96b571a30bd')
 'manifest.webmanifest'=@('application/manifest+json','8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564')
 'icon.svg'=@('image/svg+xml','490322634ebe60fbd0c20fa60124e5b339551de9920bf145321a5249eed38699')
}
$BaseCsp="default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
function HashHex([byte[]]$Bytes){
 $sha=[Security.Cryptography.SHA256]::Create()
 try { return ([BitConverter]::ToString($sha.ComputeHash($Bytes))).Replace('-','').ToLowerInvariant() }
 finally { $sha.Dispose() }
}
function CspHash([string]$Text){
 $sha=[Security.Cryptography.SHA256]::Create()
 try { return "'sha256-"+[Convert]::ToBase64String($sha.ComputeHash($Utf8.GetBytes($Text)))+"'" }
 finally { $sha.Dispose() }
}
function AssertPlainPath([string]$P){
 $item=Get-Item -LiteralPath $P -Force
 if(($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0){throw 'No se admiten enlaces, puntos de montaje ni accesos redirigidos.'}
}
function VerifiedResources {
 AssertPlainPath $Root
 $out=@{}
 foreach($name in $Expected.Keys){
  $p=Join-Path $Root $name
  AssertPlainPath $p
  $bytes=[IO.File]::ReadAllBytes($p)
  if((HashHex $bytes) -cne $Expected[$name][1]){throw "Recurso alterado: $name. No se abrira la aplicacion."}
  $out[$name]=@{Bytes=$bytes; Type=$Expected[$name][0]}
 }
 $html=$Utf8.GetString($out['index.html'].Bytes)
 $scripts=[regex]::Matches($html,'<script>([\s\S]*?)</script>')
 $styles=[regex]::Matches($html,'<style>([\s\S]*?)</style>')
 if($scripts.Count -ne 1 -or $styles.Count -ne 1){throw 'Bloques CSP inesperados.'}
 $scriptHash=CspHash $scripts[0].Groups[1].Value
 $styleHash=CspHash $styles[0].Groups[1].Value
 if($scriptHash -cne "'sha256-2r9BWIUj/xA0Mo5v6Z0mcx/h9Zwg06UapUFBxNHyWIg='" -or $styleHash -cne "'sha256-eD3wyPKFIcbPjRnXrQ/oFBe22mMTzUqX0m0cM6K6Xgc='"){throw 'CSP no coincide.'}
 $pageHashes=@((CspHash '@page{size:letter landscape;margin:12mm}'),(CspHash '@page{size:letter portrait;margin:12mm}'))
 $script:DocCsp=$BaseCsp.Replace("script-src 'self'","script-src $scriptHash").Replace("style-src 'self'","style-src $styleHash $($pageHashes -join ' ')")
 return $out
}
function Get-Chrome {
 $paths=@()
 if($env:ProgramFiles){$paths+=Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'}
 if(${env:ProgramFiles(x86)}){$paths+=Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'}
 if($env:LOCALAPPDATA){$paths+=Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe'}
 foreach($p in $paths){if(Test-Path -LiteralPath $p -PathType Leaf){return $p}}
 throw 'Google Chrome no encontrado. Instale o actualice Chrome desde su fuente oficial; no use otro perfil.'
}
function Open-IsolatedChrome([bool]$ExistingOnly){
 $chrome=Get-Chrome
 if(Test-Path -LiteralPath $Profile){
  AssertPlainPath $Profile
  if(!(Test-Path -LiteralPath $Marker -PathType Leaf)){throw 'La carpeta de perfil existe sin identificacion F19. No se utilizara.'}
  AssertPlainPath $Marker
  if([IO.File]::ReadAllText($Marker) -cne "F19 $Build $Origin"){throw 'Identificacion del perfil no coincide.'}
 }else{
  if($ExistingOnly){throw 'Primero debe crear el perfil de ensayo con INICIAR_F19.cmd.'}
  [void][IO.Directory]::CreateDirectory($Profile)
  [IO.File]::WriteAllText($Marker,"F19 $Build $Origin",$Utf8)
 }
 Write-Host "Chrome de ensayo: $($chrome)"; Write-Host "Version: $((Get-Item -LiteralPath $chrome).VersionInfo.ProductVersion)"
 $arguments=@("--user-data-dir=`"$Profile`"",'--no-first-run','--no-default-browser-check','--disable-sync','--disable-extensions','--new-window',"$Origin/")
 Start-Process -FilePath $chrome -ArgumentList $arguments
}
function New-LoopbackListener {
 $listener=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$Port)
 $listener.Server.ExclusiveAddressUse=$true
 try{$listener.Start();return $listener}catch{$listener.Stop();throw "Puerto local $Port ocupado o no disponible. No se abrira otro servidor."}
}
function Send-Response($Stream,[int]$Code,[byte[]]$Body,[string]$Type,[string]$Method){
 $reason=if($Code -eq 200){'OK'}else{'Not Found'}
 $head="HTTP/1.1 $Code $reason`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`nCache-Control: no-store`r`n"
 if($Code -eq 200){
  $head+="Content-Type: $Type`r`nX-Content-Type-Options: nosniff`r`nReferrer-Policy: no-referrer`r`nX-Frame-Options: DENY`r`n"
  if($Type.StartsWith('text/html')){$head+="Content-Security-Policy: $DocCsp`r`n"}
  if($Type.StartsWith('text/javascript')){$head+="Content-Security-Policy: $BaseCsp`r`n"}
 }
 $header=$Ascii.GetBytes($head+"`r`n");$Stream.Write($header,0,$header.Length)
 if($Method -cne 'HEAD' -and $Body.Length -gt 0){$Stream.Write($Body,0,$Body.Length)}
 $Stream.Flush()
}
function Handle-Client($Client,$Resources){
 try{
  $Client.ReceiveTimeout=2000;$Client.SendTimeout=2000
  $stream=$Client.GetStream()
  $mem=New-Object IO.MemoryStream
  try {
   $tail=0; $complete=$false
   while($mem.Length -lt 16384){
    $b=$stream.ReadByte();if($b -lt 0){return}
    $mem.WriteByte([byte]$b)
    switch($tail){
     0 {if($b -eq 13){$tail=1}}
     1 {if($b -eq 10){$tail=2}else{$tail=0}}
     2 {if($b -eq 13){$tail=3}else{$tail=0}}
     3 {if($b -eq 10){$complete=$true}else{$tail=0}}
    }
    if($complete){break}
   }
   if(!$complete){return}
   $lines=$Ascii.GetString($mem.ToArray()).Split(@("`r`n"),[StringSplitOptions]::None)
   $req=[regex]::Match($lines[0],'^([A-Z]+) ([^ ]+) HTTP/1\.[01]$')
   $method=if($req.Success){$req.Groups[1].Value}else{''}
   $target=if($req.Success){$req.Groups[2].Value}else{''}
   $hostHeaders=@($lines | Where-Object {$_ -match '^Host\s*:'})
   $invalidBody=@($lines | Where-Object {$_ -match '^Transfer-Encoding\s*:' -or ($_ -match '^Content-Length\s*:' -and $_ -notmatch '^Content-Length:\s*0\s*$')})
   $name=switch -CaseSensitive ($target){'/'{'index.html'} '/index.html'{'index.html'} '/sw.js'{'sw.js'} '/manifest.webmanifest'{'manifest.webmanifest'} '/icon.svg'{'icon.svg'} default{''}}
   if($hostHeaders.Count -ne 1 -or $hostHeaders[0].Trim() -notmatch ('^Host:\s*127\.0\.0\.1:'+ $Port +'$') -or $invalidBody.Count -ne 0 -or ($method -cne 'GET' -and $method -cne 'HEAD') -or !$name){
    Send-Response $stream 404 ([byte[]]@()) '' $method;return
   }
   $r=$Resources[$name];Send-Response $stream 200 $r.Bytes $r.Type $method
  }finally{$mem.Dispose()}
 }catch [IO.IOException]{}catch [Net.Sockets.SocketException]{}finally{$Client.Dispose()}
}
$listener=$null
try{
 $resources=VerifiedResources
 if($Mode -eq 'VerifyOnly'){Write-Host "R063_RESOURCES_OK $Build 4/4";exit 0}
 if($Mode -eq 'Offline'){
  $listener=New-LoopbackListener; $listener.Stop();$listener=$null
  Open-IsolatedChrome $true
  Write-Host 'Abierto sin servidor; solo el perfil F19. Si no carga, use INICIAR_F19.cmd.'
  exit 0
 }
 $listener=New-LoopbackListener
 Write-Host "R063_READY $Build $Origin/ (solo loopback, 4 recursos exactos)"
 if($Mode -eq 'Online'){Open-IsolatedChrome $false}
 Write-Host 'Mantenga esta ventana abierta. Para parar el servidor, Ctrl+C o cierre esta ventana.'
 while($true){$client=$listener.AcceptTcpClient();Handle-Client $client $resources}
}catch{
 Write-Host "ERROR F19: $($_.Exception.Message)" -ForegroundColor Red
 exit 1
}finally{if($null -ne $listener){$listener.Stop()}}
