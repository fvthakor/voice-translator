# Alternative installation if requirements.txt fails
# Run this file: python install_dependencies.py

import subprocess
import sys

def install_package(package):
    """Install a package using pip"""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"✓ Successfully installed {package}")
        return True
    except subprocess.CalledProcessError:
        print(f"✗ Failed to install {package}")
        return False

def main():
    packages = [
        "SpeechRecognition==3.10.0",
        "googletrans==3.1.0a0",
        "pydub==0.25.1"
    ]
    
    print("Installing Python dependencies...\n")
    
    # First, upgrade pip
    print("Upgrading pip...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "--upgrade", "pip"])
    
    # Install each package
    failed = []
    for package in packages:
        if not install_package(package):
            failed.append(package)
    
    if failed:
        print("\n⚠ The following packages failed to install:")
        for pkg in failed:
            print(f"  - {pkg}")
        print("\nTrying alternative versions...")
        
        # Try alternative googletrans if it failed
        if any("googletrans" in pkg for pkg in failed):
            print("\nTrying alternative googletrans version...")
            install_package("googletrans==4.0.0-rc1")
    else:
        print("\n✓ All dependencies installed successfully!")

if __name__ == "__main__":
    main()
