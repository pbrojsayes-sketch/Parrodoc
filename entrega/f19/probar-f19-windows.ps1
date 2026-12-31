param([Parameter(Mandatory=$true)][string]$Kit)
$ErrorActionPreference='Stop'
$Kit=[IO.Path]::GetFullPath($Kit)
$port=18762
$base="127.0.0.1:$port"
$launcher=Join-Path $Kit 'ParroDoc-F19.ps1'
$contract=(& node -e "const s=require('./entrega/servidor-r062.cjs');console.log(JSON.stringify({doc:s.DOC_POLICY,base:s.CSP_BASE}))") | ConvertFrom-Json
if($LASTEXITCODE -ne 0 -or !$contract.doc -or !$contract.base){throw 'Cannot obtain reviewed CSP contract'}
function Run-Launcher([string]$Mode,[string]$At=$Kit){
 $script=Join-Path $At 'ParroDoc-F19.ps1'
 $p=Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',"`"$script`"",'-Mode',$Mode) -PassThru -Wait -WindowStyle Hidden
 return $p.ExitCode
}
function Request([string]$Method,[string]$Target,[string]$HostHeader=$base){
 $client=[Net.Sockets.TcpClient]::new()
 try{
  $client.ReceiveTimeout=6000;$client.SendTimeout=6000;$client.Connect('127.0.0.1',$port)
  $stream=$client.GetStream();$data=[Text.Encoding]::ASCII.GetBytes("$Method $Target HTTP/1.1`r`nHost: $HostHeader`r`nConnection: close`r`n`r`n")
  $stream.Write($data,0,$data.Length)
  $ms=[IO.MemoryStream]::new()
  try{$stream.CopyTo($ms);$all=$ms.ToArray()}finally{$ms.Dispose()}
  $index=-1
  for($i=0;$i -le $all.Length-4;$i++){if($all[$i] -eq 13 -and $all[$i+1] -eq 10 -and $all[$i+2] -eq 13 -and $all[$i+3] -eq 10){$index=$i;break}}
  if($index -lt 0){throw 'Malformed HTTP response'}
  $header=[Text.Encoding]::ASCII.GetString($all,0,$index)
  [byte[]]$body=New-Object byte[] ($all.Length-$index-4)
  [Array]::Copy($all,$index+4,$body,0,$body.Length)
  return @{Header=$header;Body=$body}
 }finally{$client.Dispose()}
}
function AssertTrue([bool]$condition,[string]$reason){if(!$condition){throw $reason}}
AssertTrue ((Run-Launcher 'VerifyOnly') -eq 0) 'resource verify failed'
$bad=Join-Path ([IO.Path]::GetTempPath()) ('parrodoc-r063-tamper-'+[guid]::NewGuid())
[void][IO.Directory]::CreateDirectory($bad)
try{
 foreach($n in @('ParroDoc-F19.ps1','index.html','sw.js','manifest.webmanifest','icon.svg')){Copy-Item -LiteralPath (Join-Path $Kit $n) -Destination $bad}
 [IO.File]::AppendAllText((Join-Path $bad 'icon.svg'),'ALTERACION FICTICIA')
 AssertTrue ((Run-Launcher 'VerifyOnly' $bad) -ne 0) 'modified resource accepted'
}finally{Remove-Item -LiteralPath $bad -Recurse -Force}
$out=Join-Path $env:TEMP ('r063-out-'+[guid]::NewGuid()+'.txt');$err=$out+'.err'
$p=Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',"`"$launcher`"",'-Mode','ServeOnly') -PassThru -WindowStyle Hidden -RedirectStandardOutput $out -RedirectStandardError $err
try {
 $ready=$false
 for($i=0;$i -lt 60;$i++){
  if($p.HasExited){throw "server quit: $(Get-Content -LiteralPath $out -Raw) $(Get-Content -LiteralPath $err -Raw)"}
  if((Test-Path -LiteralPath $out) -and (Get-Content -LiteralPath $out -Raw) -match 'R063_READY'){try{$r=Request GET '/';if($r.Header.StartsWith('HTTP/1.1 200')){$ready=$true;break}}catch{}}
  Start-Sleep -Milliseconds 500
 }
 AssertTrue $ready 'server not ready'
 AssertTrue ((Run-Launcher 'ServeOnly') -ne 0) 'second server acquired occupied port'
 foreach($name in @('index.html','sw.js','manifest.webmanifest','icon.svg')){
  $r=Request GET "/$name"
  AssertTrue ($r.Header.StartsWith('HTTP/1.1 200')) "GET $name denied"
  $src=[IO.File]::ReadAllBytes((Join-Path $Kit $name))
  AssertTrue ([Convert]::ToBase64String($r.Body) -ceq [Convert]::ToBase64String($src)) "resource body mismatch $name"
  AssertTrue ($r.Header.Contains('Cache-Control: no-store') -and $r.Header.Contains('X-Content-Type-Options: nosniff') -and $r.Header.Contains('X-Frame-Options: DENY')) "security headers $name"
  $h=Request HEAD "/$name"
  AssertTrue ($h.Header.StartsWith('HTTP/1.1 200') -and $h.Body.Length -eq 0 -and $h.Header.Contains("Content-Length: $($src.Length)")) "HEAD mismatch $name"
  if($name -eq 'index.html'){AssertTrue (($r.Header.Split(@("`r`n"),[StringSplitOptions]::None)) -ccontains ("Content-Security-Policy: "+$contract.doc)) 'HTML CSP exact'}
  if($name -eq 'sw.js'){AssertTrue (($r.Header.Split(@("`r`n"),[StringSplitOptions]::None)) -ccontains ("Content-Security-Policy: "+$contract.base)) 'SW CSP exact'}
 }
 foreach($path in @('/ParroDoc-F19.ps1','/perfil-exclusivo-F19-r062a/','/FOTO_FICTICIA.png','/backup.pdoc','/index.html?x=1','/../index.html','/%69ndex.html','/INDEX.HTML')){
  $r=Request GET $path;AssertTrue ($r.Header.StartsWith('HTTP/1.1 404') -and $r.Body.Length -eq 0) "unexpected path $path"
 }
 $r=Request POST '/';AssertTrue ($r.Header.StartsWith('HTTP/1.1 404')) 'POST accepted'
 $r=Request GET '/' 'evil.invalid';AssertTrue ($r.Header.StartsWith('HTTP/1.1 404')) 'other Host accepted'
 AssertTrue (!(Test-Path -LiteralPath (Join-Path $Kit 'perfil-exclusivo-F19-r062a'))) 'ServeOnly created browser profile'
 Write-Host 'R063_WINDOWS_OK exact resources, GET HEAD, strict CSP, denied paths/host/method, tamper rejected, port collision, no profile created'
}finally{
 if(!$p.HasExited){Stop-Process -Id $p.Id -Force; $p.WaitForExit()}
 if(Test-Path -LiteralPath $out){Get-Content -LiteralPath $out;Remove-Item -LiteralPath $out -Force}
 if(Test-Path -LiteralPath $err){Get-Content -LiteralPath $err;Remove-Item -LiteralPath $err -Force}
}
