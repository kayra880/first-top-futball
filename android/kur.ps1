# APK derler. kullanim: kur.ps1 -Sdk <build-tools klasoru> -Jar <android.jar> -Oyun <oyun.zip> -Anahtar <anahtar.p12> -Sifre <sifre dosyasi> -Cikti <apk>
param($Sdk, $Jar, $Oyun, $Anahtar, $Sifre, $Cikti, $Jdk = 'C:\Program Files\Java\jdk-23\bin')
$ErrorActionPreference = 'Stop'; $b = Split-Path -Parent $MyInvocation.MyCommand.Path; $t = Join-Path $env:TEMP ('ftf-apk-' + [Guid]::NewGuid().ToString('N')); New-Item -ItemType Directory "$t\v\assets\oyun", "$t\s", "$t\d" | Out-Null
function Denetle($ne) { if ($LASTEXITCODE) { throw "$ne basarisiz ($LASTEXITCODE)" } }
Expand-Archive $Oyun "$t\v\assets\oyun"; & "$Sdk\aapt2.exe" compile --dir "$b\res" -o "$t\res.zip"; Denetle 'aapt2 compile'
& "$Sdk\aapt2.exe" link -I $Jar --manifest "$b\AndroidManifest.xml" -o "$t\a.apk" "$t\res.zip"; Denetle 'aapt2 link'
& "$Jdk\javac.exe" -nowarn -encoding UTF-8 -source 11 -target 11 -cp $Jar -d "$t\s" (Get-ChildItem "$b\src" -Recurse -Filter *.java | ForEach-Object FullName); Denetle 'javac'
& "$Jdk\java.exe" -cp "$Sdk\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $Jar --output "$t\d" (Get-ChildItem "$t\s" -Recurse -Filter *.class | ForEach-Object FullName); Denetle 'd8'
# dosyalar jar ile eklenir: aapt2 Windows'ta alt klasor yollarini ters egik cizgiyle yazar, Android bulamaz
& "$Jdk\jar.exe" ufM "$t\a.apk" -C "$t\d" classes.dex -C "$t\v" assets; Denetle 'jar'
& "$Sdk\zipalign.exe" -f -p 4 "$t\a.apk" "$t\h.apk"; Denetle 'zipalign'
& "$Jdk\java.exe" -jar "$Sdk\lib\apksigner.jar" sign --ks $Anahtar --ks-pass "file:$Sifre" --out $Cikti "$t\h.apk"; Denetle 'apksigner'
& "$Jdk\java.exe" -jar "$Sdk\lib\apksigner.jar" verify --print-certs $Cikti; Denetle 'imza denetimi'; Remove-Item $t -Recurse -Force; Get-Item $Cikti | ForEach-Object { "$($_.Name) $([Math]::Round($_.Length / 1MB, 1)) MB" }