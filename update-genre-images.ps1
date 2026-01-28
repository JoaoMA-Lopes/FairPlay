# Script to change grey subtitles to white in genre images
# Uses ImageMagick to replace grey colors with white

$genretitlesPath = "web\Genretitles"
$files = Get-ChildItem -Path $genretitlesPath -Filter "*.png"

Write-Host "Processing $($files.Count) image files..."

foreach ($file in $files) {
    $inputPath = $file.FullName
    $outputPath = $inputPath
    
    Write-Host "Processing: $($file.Name)"
    
    # Use ImageMagick to replace grey colors with white
    # This targets common grey shades (#666666, #8f98a0, #999999, etc.) and replaces with white
    # The -fuzz parameter allows slight color variations to be matched
    
    # First, let's try replacing dark grey to light grey shades with white
    # We'll use multiple passes to catch different grey tones
    
    # Pass 1: Replace dark grey (#666666 range)
    magick $inputPath -fuzz 10% -fill white -opaque "#666666" $outputPath
    
    # Pass 2: Replace medium grey (#8f98a0 range)  
    magick $outputPath -fuzz 10% -fill white -opaque "#8f98a0" $outputPath
    
    # Pass 3: Replace light grey (#999999 range)
    magick $outputPath -fuzz 10% -fill white -opaque "#999999" $outputPath
    
    # Pass 4: Replace any remaining grey tones in the subtitle area
    # We'll target greys in a broader range
    magick $outputPath -fuzz 15% -fill white -opaque "rgb(100,100,100)" -opaque "rgb(120,120,120)" -opaque "rgb(140,140,140)" -opaque "rgb(160,160,160)" $outputPath
    
    Write-Host "  ✓ Updated: $($file.Name)"
}

Write-Host "`nDone! All images processed."














