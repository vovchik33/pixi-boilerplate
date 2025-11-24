#!/bin/bash

# Script to setup Cordova project: install dependencies and add platforms
set -e  # Exit on error

echo "Installing root dependencies..."
npm install

echo "Installing UI dependencies..."
cd ui
npm install
cd ..

echo "Adding Cordova platforms..."
npm run platforms:add

echo "Setup complete!"

