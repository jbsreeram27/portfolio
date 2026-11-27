@echo off
title JB SREERAM 3D Portfolio Server
cd /d "D:\jb-sreeram-portfolio"
echo Starting JB SREERAM 3D Portfolio on Port 3000...
start http://localhost:3000/
npm run dev
pause
