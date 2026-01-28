# PowerShell script to package the IndieLens project
# Excludes node_modules, .git, dist, and build artifacts
# Includes .env files (both .env and .env.example)

$excludePatterns = @(
    'node_modules',
    '.git',
    'dist',
    'x64',
    '.next',
    '*.zip',
    'indielens-project.zip'
)

$files = Get-ChildItem -Path . -Recurse -File | Where-Object {
    $file = $_
    $shouldInclude = $true
    
    # Include .env files (both .env and .env.example)
    # Note: This includes actual API keys - ensure repository is private or keys are safe to expose
    
    # Check exclude patterns
    foreach ($pattern in $excludePatterns) {
        if ($file.FullName -match [regex]::Escape($pattern) -or $file.FullName -like $pattern) {
            $shouldInclude = $false
            break
        }
    }
    
    return $shouldInclude
}

Write-Host "Found $($files.Count) files to package..."
Write-Host "Creating zip archive..."

# Create zip file
$zipPath = Join-Path $PSScriptRoot "indielens-project.zip"
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

Compress-Archive -Path $files.FullName -DestinationPath $zipPath -CompressionLevel Optimal

$zipSize = (Get-Item $zipPath).Length / 1MB
Write-Host "✓ Created: $zipPath ($([math]::Round($zipSize, 2)) MB)"

