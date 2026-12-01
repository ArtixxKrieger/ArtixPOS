#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const manifestPath = path.join(
  __dirname,
  "..",
  "android",
  "app",
  "src",
  "main",
  "AndroidManifest.xml",
);

console.log("[setup-deeplink] Patching AndroidManifest.xml for OAuth deep-link...");

if (!fs.existsSync(manifestPath)) {
  console.warn(
    "[setup-deeplink] AndroidManifest.xml not found — is android platform initialised? Skipping.",
  );
  process.exit(0);
}

let manifest = fs.readFileSync(manifestPath, "utf8");

const intentFilter = `
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="com.artixpos.app" android:pathPrefix="/oauth2redirect" />
            </intent-filter>`;

if (manifest.includes('android:host="com.artixpos.app"')) {
  console.log("[setup-deeplink] Deep-link intent filter already present — skipping.");
  process.exit(0);
}

const activityRegex = /(<activity[^>]*android:name="[^"]*"[^>]*>)/;
const match = manifest.match(activityRegex);

if (!match) {
  console.warn("[setup-deeplink] Could not find main activity in AndroidManifest.xml — skipping.");
  process.exit(0);
}

manifest = manifest.replace(match[0], match[0] + intentFilter);

fs.writeFileSync(manifestPath, manifest, "utf8");
console.log("[setup-deeplink] ✅ Deep-link intent filter injected for Google OAuth.");
