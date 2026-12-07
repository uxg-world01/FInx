[app]
title = Finx
package.name = finx
package.domain = org.finx

source.dir = .
source.include_exts = py,png,jpg,kv,atlas,json,ttf,otf,csv
source.exclude_dirs = tests,bin,.buildozer,.git,venv,.venv
source.exclude_patterns = buildozer.spec,requirements*.txt,*.md

version = 1.0.0

# IMPORTANT: use a curated runtime list — not the whole requirements.txt
requirements = python3,kivy==2.3.0,kivymd==1.2.0,requests,urllib3,certifi,idna,charset-normalizer,anyio,h11,python-dotenv,finnhub-python,numpy,pandas,python-dateutil,pytz,tzdata,packaging,typing_extensions,platformdirs,filelock,Flask,Werkzeug,Jinja2,MarkupSafe,itsdangerous,click,blinker,peewee

orientation = portrait
fullscreen = 0

android.permissions = INTERNET, ACCESS_NETWORK_STATE

# Use p4a's compiled blacklist if you hit issues
android.blacklist_src = 

# ------------------------------------------------------------------
# Android SDK / NDK — stable combo for Buildozer 1.6.0
# ------------------------------------------------------------------

android.sdk_path = /home/jinwoo/.buildozer/android/platform/android-sdk
android.build_tools_version = 34.0.0
android.api = 34
android.minapi = 21
android.ndk = 25b
android.ndk_path = /home/jinwoo/.buildozer/android/platform/android-ndk-r25b
android.ndk_api = 24
android.archs = arm64-v8a, armeabi-v7a
android.accept_sdk_license = True

# Signing (uncomment and fill for release)
# android.release_artifact = finx-1.0.0-release.apk
# android.debug_artifact = finx-1.0.0-debug.apk

[buildozer]
log_level = 2
warn_on_root = 1

# Keystore for release (fill in if shipping)
# release_keystore = finx.keystore
# release_keyalias = finx
# release_keyalias_pass = YOUR_KEY_PASSWORD
# release_keystore_pass = YOUR_STORE_PASSWORD