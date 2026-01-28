#!/bin/bash

# Clean up old themed components (these are now in globals/)
rm -f ./components/themed-text.tsx
rm -f ./components/themed-view.tsx
rm -f ./components/external-link.tsx
rm -f ./components/hello-wave.tsx
rm -f ./components/parallax-scroll-view.tsx
rm -f ./components/haptic-tab.tsx

# Remove duplicate old-style components
rm -f ./components/ui/icon-symbol.ios.tsx

# Remove unnecessary documentation files
rm -f ./README_MOBILE.md
rm -f ./AUTH_GUIDE.md
rm -f ./TESTING_GUIDE.md

echo "✅ Cleanup complete!"
echo "Structure is now clean and organized like Super60-app-dev"
