#!/bin/bash
# Create submission package ZIP

mkdir -p submission_package
cp HACKATHON_DESCRIPTION.md submission_package/
cp SERVICES_USED.md submission_package/
cp SUBMISSION_PACKAGE.md submission_package/
cp README.md submission_package/

# Create a simple text file with links
cat > submission_package/LINKS.txt << EOF
IndieLens - Hackathon Submission

LIVE SITE: http://161.35.133.125
GITHUB: https://github.com/JoaoMA-Lopes/indielens
BRANCH: liquidmetal-2025

Quick Test:
1. Visit http://161.35.133.125
2. Browse games and click on any game
3. Try the "Summarize" buttons
4. Try the "Explain Match" button if logged in

All documentation is included in this package.
See SUBMISSION_PACKAGE.md for overview.
See SERVICES_USED.md for services documentation.
EOF

zip -r IndieLens_Submission.zip submission_package/
rm -rf submission_package/

echo "✅ Created IndieLens_Submission.zip"










