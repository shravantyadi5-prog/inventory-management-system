# StockFlow - One-Click Deploy to Netlify
# Run this script from the project folder to rebuild and redeploy the site.
# Usage:  Right-click -> Run with PowerShell   OR   .\deploy.ps1

Set-Location $PSScriptRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   StockFlow Deploy to Netlify" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Build ────────────────────────────────────────────────────────────
Write-Host "[1/3] Building production bundle..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "ERROR: Build failed. Fix the errors above and try again." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "      Build succeeded!" -ForegroundColor Green

# ── Step 2: Zip the dist folder ──────────────────────────────────────────────
Write-Host "[2/3] Packaging dist folder..." -ForegroundColor Yellow
$zipPath = Join-Path $PSScriptRoot "dist-deploy.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $PSScriptRoot "dist" "*") -DestinationPath $zipPath -CompressionLevel Optimal
$sizeMB = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Host "      Package created: $sizeMB MB" -ForegroundColor Green

# ── Step 3: Upload to Netlify via REST API ───────────────────────────────────
Write-Host "[3/3] Deploying to Netlify..." -ForegroundColor Yellow
$configPath = Join-Path $env:APPDATA "netlify\Config\config.json"
$config     = Get-Content $configPath -Raw | ConvertFrom-Json
$token      = $config.users.PSObject.Properties.Value.auth.token
$siteId     = "051a0f58-2fd6-4cd5-9b88-52be17bdd4d0"

$headers  = @{ "Authorization" = "Bearer $token"; "Content-Type" = "application/zip" }
$zipBytes = [System.IO.File]::ReadAllBytes($zipPath)

try {
    $response = Invoke-RestMethod `
        -Uri "https://api.netlify.com/api/v1/sites/$siteId/deploys" `
        -Method Post `
        -Headers $headers `
        -Body $zipBytes

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "   DEPLOYED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "   Live URL : https://stockflow-inventory-app.netlify.app" -ForegroundColor Cyan
    Write-Host "   State    : $($response.state)" -ForegroundColor White
    Write-Host ""
    Write-Host "The site will be live in ~15 seconds." -ForegroundColor Gray
} catch {
    Write-Host ""
    Write-Host "ERROR: Netlify upload failed." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

# Clean up zip
Remove-Item $zipPath -Force -ErrorAction SilentlyContinue

Write-Host ""
Read-Host "Press Enter to exit"
