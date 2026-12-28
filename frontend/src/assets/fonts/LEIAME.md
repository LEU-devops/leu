# Archivo (self-hosted)

`archivo-leu.woff2`: Archivo (SIL Open Font License 1.1, Omnibus-Type), variable font from Google Fonts,
trimmed for this site: weight 400-800, width 75-100, Latin + Latin-1 + punctuation (Portuguese).
46 KB instead of 90 KB, and no request to Google. Characters outside that range fall back to the system font.
To rebuild: fontTools `instancer` (wdth 75:100, wght 400:800) then `subset`.
