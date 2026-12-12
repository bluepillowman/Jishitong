$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:Path="D:\Android\Sdk\build-tools\35.0.0;"+$env:Path
$androidJar='D:\Android\Sdk\platforms\android-36\android.jar'
function Assert-BuildSuccess {if($LASTEXITCODE -ne 0){throw "Build failed: $LASTEXITCODE"}}
New-Item -ItemType Directory -Force build,build\classes | Out-Null
aapt2.exe compile --dir android\res -o build\res.zip
Assert-BuildSuccess
aapt2.exe link -o build\base.apk -I $androidJar --manifest android\AndroidManifest.xml -A app build\res.zip
Assert-BuildSuccess
javac -encoding UTF-8 --release 11 -classpath $androidJar -d build\classes android\Home.java
Assert-BuildSuccess
jar cf build\home.jar -C build\classes .
Assert-BuildSuccess
d8.bat --min-api 26 --lib $androidJar --output build build\home.jar
Assert-BuildSuccess
jar uf build\base.apk -C build classes.dex
Assert-BuildSuccess
zipalign.exe -f 4 build\base.apk build\aligned.apk
Assert-BuildSuccess
apksigner.bat sign --ks "$env:USERPROFILE\.android\debug.keystore" --ks-pass pass:android --out build\Jishitong.apk build\aligned.apk
Assert-BuildSuccess
apksigner.bat verify --verbose build\Jishitong.apk
Assert-BuildSuccess
