#!/usr/bin/env python3
"""
Packages the Seedling codebase (React PWA + Python ML pipeline) into a zip file in public/
so the user can download the entire project directly from the browser.
"""

import os
import zipfile

def package():
    output_zip = "public/seedling_project.zip"
    exclude_dirs = {
        "node_modules", "dist", ".git", ".aistudio", "__pycache__", ".vite"
    }
    exclude_files = {
        "seedling_project.zip", "package-lock.json", "bun.lock"
    }

    print(f"Creating project package at {output_zip}...")
    with zipfile.ZipFile(output_zip, "w", zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk("."):
            # Exclude unwanted directories
            dirs[:] = [d for d in dirs if d not in exclude_dirs and not d.startswith(".")]

            for file in files:
                if file in exclude_files:
                    continue
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, ".")
                zipf.write(full_path, rel_path)

    size_mb = os.path.getsize(output_zip) / (1024 * 1024)
    print(f"✓ Project successfully packaged: {output_zip} ({size_mb:.2f} MB)")

if __name__ == "__main__":
    package()
