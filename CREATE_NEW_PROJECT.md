# Creating a New Project from Pixi Boilerplate

## AI Prompt Template

Use this prompt to create a new project from the boilerplate:

```
Clone the repository git@github.com:vovchik33/pixi-boilerplate.git to the folder [PARENT_FOLDER] and rename the cloned directory to [PROJECT_NAME]. 

Then perform the following renaming operations throughout the project:
1. Rename the directory `ui/_src/pixiboilerplate` to `ui/_src/[PROJECT_NAME]`
2. Replace all occurrences of "pixiboilerplate" (case-insensitive) with "[PROJECT_NAME]" in:
   - All TypeScript/JavaScript files
   - package.json files (both root and ui/)
   - config.xml
   - README.md
   - vite.config.ts
   - Any other configuration files
3. Replace all occurrences of "Pixi Boilerplate" (display name) with "[PROJECT_DISPLAY_NAME]" in:
   - package.json files
   - config.xml
   - ui/index.html
   - README.md
4. Update package names and IDs:
   - Root package.json: change "com.example.pixiboilerplate" to "com.example.[PROJECT_NAME]"
   - UI package.json: change "pixiboilerplate-ui" to "[PROJECT_NAME]-ui"
   - config.xml: change widget id "com.vkv.pixiboilerplate" to "com.vkv.[PROJECT_NAME]"
5. Update storage keys in game-storage.ts from "pixiboilerplate-*" to "[PROJECT_NAME]-*"
6. Update asset paths in all files that reference "./src/pixiboilerplate/assets" to "./src/[PROJECT_NAME]/assets"
7. Remove boilerplate-specific documentation files:
   - AI_PROMPT_TEMPLATE.txt
   - CREATE_NEW_PROJECT.md

After all renaming is complete, run the setup.sh script to install dependencies and add Cordova platforms.

Verify that:
- All files have been renamed correctly
- No references to "pixiboilerplate" remain (except in git history)
- The project builds successfully
```

## Example Usage

**For a project called "learnabc":**

```
Clone the repository git@github.com:vovchik33/pixi-boilerplate.git to the folder SmartTapGames and rename the cloned directory to learnabc. 

Then perform the following renaming operations throughout the project:
1. Rename the directory `ui/_src/pixiboilerplate` to `ui/_src/learnabc`
2. Replace all occurrences of "pixiboilerplate" (case-insensitive) with "learnabc" in all files
3. Replace all occurrences of "Pixi Boilerplate" with "Learn ABC" in display names
4. Update package names and IDs:
   - Root package.json: change "com.example.pixiboilerplate" to "com.example.learnabc"
   - UI package.json: change "pixiboilerplate-ui" to "learnabc-ui"
   - config.xml: change widget id "com.vkv.pixiboilerplate" to "com.vkv.learnabc"
5. Update storage keys from "pixiboilerplate-*" to "learnabc-*"
6. Update asset paths from "./src/pixiboilerplate/assets" to "./src/learnabc/assets"
7. Remove boilerplate-specific documentation files:
   - AI_PROMPT_TEMPLATE.txt
   - CREATE_NEW_PROJECT.md

After all renaming is complete, run the setup.sh script to install dependencies and add Cordova platforms.

Verify that all files have been renamed correctly and no references to "pixiboilerplate" remain.
```

## Quick Reference

**Replace these placeholders:**
- `[PARENT_FOLDER]` - Parent directory where project will be created (e.g., "SmartTapGames")
- `[PROJECT_NAME]` - Lowercase project name, no spaces (e.g., "learnabc", "mygame")
- `[PROJECT_DISPLAY_NAME]` - Human-readable display name (e.g., "Learn ABC", "My Game")

**Files that typically need renaming:**
- `ui/_src/pixiboilerplate/` → `ui/_src/[PROJECT_NAME]/`
- `package.json` (root and ui/)
- `config.xml`
- `ui/index.html`
- `README.md`
- `ui/vite.config.ts`
- `ui/_src/main.ts`
- `ui/_src/[PROJECT_NAME]/index.ts`
- `ui/_src/[PROJECT_NAME]/screens/*.ts`
- `ui/_src/[PROJECT_NAME]/storage/game-storage.ts`

## Automated Script (Future Enhancement)

Consider creating a script `create-project.sh` that automates this process:

```bash
#!/bin/bash
# Usage: ./create-project.sh <parent-folder> <project-name> <display-name>

PARENT_FOLDER=$1
PROJECT_NAME=$2
DISPLAY_NAME=$3

# Clone and rename
git clone git@github.com:vovchik33/pixi-boilerplate.git "$PARENT_FOLDER/$PROJECT_NAME"
cd "$PARENT_FOLDER/$PROJECT_NAME"

# Rename directory
mv ui/_src/pixiboilerplate "ui/_src/$PROJECT_NAME"

# Replace in files (using sed or similar)
# ... (implementation details)

# Run setup
./setup.sh
```

