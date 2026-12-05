<#
  JOYHOME — 시험지 생성기 배포 스크립트
  ------------------------------------------------------------------
  ANTHROPIC_API_KEY 시크릿 주입 + Functions 배포를 한 번에 처리합니다.
  (빌드/배포는 사용자가 직접 실행하는 것이 원칙 — 이 스크립트가 그 편의판입니다)

  사전 준비 (한 번만):
    - Node 20 설치, `npm i -g firebase-tools`
    - `firebase login`
    - Firebase 콘솔에서 프로젝트를 Blaze(종량제)로 전환  ← 외부 API 호출 필수

  사용법:
    # 키를 안전하게 입력받고(화면 미표시) 함수 배포
    ./deploy.ps1

    # 키를 인자로 바로 넘기기 (히스토리에 남으니 주의)
    ./deploy.ps1 -ApiKey "sk-ant-..."

    # 시크릿은 이미 설정됨 → 배포만
    ./deploy.ps1 -SkipSecret

    # 함수 + 호스팅(프런트)까지 (프런트 빌드는 .env.local 필요)
    ./deploy.ps1 -Hosting
#>

[CmdletBinding()]
param(
    [string]$ApiKey,
    [switch]$SkipSecret,
    [switch]$Hosting,
    [string]$Project
)

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

# firebase CLI 확인
if (-not (Get-Command firebase -ErrorAction SilentlyContinue)) {
    throw "firebase CLI 가 없습니다. 'npm i -g firebase-tools' 후 다시 실행하세요."
}

$projectArg = @()
if ($Project) { $projectArg = @('--project', $Project) }

# ── 1) 시크릿 주입 ────────────────────────────────────────────────
if (-not $SkipSecret) {
    if (-not $ApiKey) {
        $secure = Read-Host -Prompt 'ANTHROPIC_API_KEY 를 입력하세요 (화면에 표시되지 않음)' -AsSecureString
        $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
        try {
            $ApiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
        } finally {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
        }
    }

    $ApiKey = $ApiKey.Trim()
    if ([string]::IsNullOrWhiteSpace($ApiKey)) { throw "API 키가 비어 있습니다." }

    # 개행 없이 임시 파일에 쓴 뒤 --data-file 로 주입 (키에 \n 섞이면 401)
    $keyFile = Join-Path $env:TEMP ("anthropic_key_{0}.txt" -f ([guid]::NewGuid()))
    try {
        [System.IO.File]::WriteAllText($keyFile, $ApiKey)
        Write-Host "→ ANTHROPIC_API_KEY 시크릿 설정 중..." -ForegroundColor Cyan
        firebase functions:secrets:set ANTHROPIC_API_KEY --data-file $keyFile @projectArg
        if ($LASTEXITCODE -ne 0) { throw "시크릿 설정 실패 (exit $LASTEXITCODE)" }
    } finally {
        Remove-Item $keyFile -ErrorAction SilentlyContinue
        $ApiKey = $null
    }
    Write-Host "✓ 시크릿 설정 완료" -ForegroundColor Green
}

# ── 2) 함수 의존성 설치 ───────────────────────────────────────────
Write-Host "→ functions 의존성 설치 중..." -ForegroundColor Cyan
Push-Location (Join-Path $PSScriptRoot 'functions')
try {
    npm install
    if ($LASTEXITCODE -ne 0) { throw "npm install 실패 (exit $LASTEXITCODE)" }
} finally {
    Pop-Location
}
Write-Host "✓ 의존성 설치 완료" -ForegroundColor Green

# ── 3) 배포 ───────────────────────────────────────────────────────
if ($Hosting) {
    Write-Host "→ 프런트 빌드 중 (npm run build)..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) { throw "루트 npm install 실패 (exit $LASTEXITCODE)" }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "빌드 실패 — .env.local 의 Firebase 설정을 확인하세요." }

    Write-Host "→ functions + hosting 배포 중..." -ForegroundColor Cyan
    firebase deploy --only functions,hosting @projectArg
} else {
    Write-Host "→ functions 배포 중..." -ForegroundColor Cyan
    firebase deploy --only functions @projectArg
}
if ($LASTEXITCODE -ne 0) { throw "배포 실패 (exit $LASTEXITCODE)" }

Write-Host "`n✓ 배포 완료. admin > '시험지 생성' 탭에서 확인하세요." -ForegroundColor Green
