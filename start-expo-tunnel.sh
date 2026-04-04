#!/bin/bash
# Lancer Expo en LAN
npx expo start --lan &

# Attendre 5 secondes que Metro démarre
sleep 5

# Lancer ngrok sur le port 8081
ngrok http 8081

