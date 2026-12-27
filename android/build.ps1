# Builds dist/pokemon-labyrinth.apk from dist/index.html. No Gradle. Everything it writes goes to a new folder under pokemon-gen3/android/out.
param([string]$JavaHome = $env:JAVA_HOME, [int]$VersionCode = 2, [string]$VersionName = '2.0.0')
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')); $sdk = Join-Path $root '../.tools/android-sdk'; $bt = Join-Path $sdk 'build-tools/android-15'; $jar = Join-Path $sdk 'platforms/android-35/android.jar'
$java = Join-Path $JavaHome 'bin/java.exe'; $javac = Join-Path $JavaHome 'bin/javac.exe'; $keytool = Join-Path $JavaHome 'bin/keytool.exe'
$out = Join-Path $PSScriptRoot ('out/' + (Get-Date -Format 'yyyyMMdd-HHmmss')); $gen = Join-Path $out 'gen'; $cls = Join-Path $out 'classes'; $dex = Join-Path $out 'dex'
New-Item -ItemType Directory -Force -Path $gen, $cls, $dex | Out-Null
function Run([string]$p, [string[]]$a) { & $p @a; if ($LASTEXITCODE -ne 0) { throw "$p exited with $LASTEXITCODE" } }
Run "$bt/aapt2.exe" @('compile', '--dir', "$PSScriptRoot/res", '-o', "$out/res.zip")
Run "$bt/aapt2.exe" @('link', '-o', "$out/a.apk", '-I', $jar, '--manifest', "$PSScriptRoot/AndroidManifest.xml", '--java', $gen, '--min-sdk-version', '26', '--target-sdk-version', '35', '--version-code', "$VersionCode", '--version-name', $VersionName, "$out/res.zip")
$src = @((Get-ChildItem -LiteralPath "$PSScriptRoot/java/app/pokefit", $gen -Filter '*.java' -Recurse).FullName)
Run $javac (@('-source', '8', '-target', '8', '-Xlint:-options', '-encoding', 'UTF-8', '-bootclasspath', ($jar + ';' + "$bt/core-lambda-stubs.jar"), '-d', $cls) + $src)
Add-Type -AssemblyName System.IO.Compression.FileSystem, System.IO.Compression
[IO.Compression.ZipFile]::CreateFromDirectory($cls, "$out/classes.jar")
Run $java @('-cp', "$bt/lib/d8.jar", 'com.android.tools.r8.D8', '--release', '--min-api', '26', '--lib', $jar, '--output', $dex, "$out/classes.jar")
$z = [IO.Compression.ZipFile]::Open("$out/a.apk", 'Update')
try { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, "$root/dist/index.html", 'assets/index.html', 'Optimal') | Out-Null; [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, "$dex/classes.dex", 'classes.dex', 'Optimal') | Out-Null } finally { $z.Dispose() }
Run "$bt/zipalign.exe" @('-f', '-p', '4', "$out/a.apk", "$out/b.apk")
$ks = Join-Path $PSScriptRoot 'test.keystore' # a test key: fine for your own phone, not for a store
if (!(Test-Path -LiteralPath $ks)) { Run $keytool @('-genkeypair', '-keystore', $ks, '-storepass', 'android', '-keypass', 'android', '-alias', 'test', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Pokemon Labyrinth test build') }
Run $java @('-jar', "$bt/lib/apksigner.jar", 'sign', '--ks', $ks, '--ks-key-alias', 'test', '--ks-pass', 'pass:android', '--key-pass', 'pass:android', '--out', "$root/dist/pokemon-labyrinth.apk", "$out/b.apk")
Run $java @('-jar', "$bt/lib/apksigner.jar", 'verify', "$root/dist/pokemon-labyrinth.apk"); Run "$bt/zipalign.exe" @('-c', '-p', '4', "$root/dist/pokemon-labyrinth.apk")
$perm = & "$bt/aapt.exe" dump permissions "$root/dist/pokemon-labyrinth.apk"; if ($perm -match 'uses-permission') { throw 'unexpected permission' }
Write-Host "dist/pokemon-labyrinth.apk $([math]::Round((Get-Item "$root/dist/pokemon-labyrinth.apk").Length / 1KB)) KB, no permissions"
